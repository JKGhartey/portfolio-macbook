"use client"

import * as React from "react"
import {
  animate,
  motion,
  useDragControls,
  useMotionValue,
  useReducedMotion,
} from "motion/react"

import type { Slot } from "@/lib/expose"
import { createGenie } from "@/lib/genie"
import { spring } from "@/lib/springs"
import { fitFrame, type Frame } from "@/lib/window-session"

type WindowState = "open" | "minimized"
// The green light: Full Screen takes the whole screen (click, ⌃⌘F); Zoom fills the desktop between the menu bar and
// the Dock (Option-click, double-click the toolbar), like macOS
type Screen = "window" | "full" | "zoomed"

// While any window is in full screen, <html data-fullscreen> tucks the menu bar and Dock away until the pointer
// reaches their screen edge (their `[html[data-fullscreen]_&]` styles)
let fullScreens = 0

// Smallest a window gets: Finder's toolbar still fits with its title truncated
const MIN_WIDTH = 640
const MIN_HEIGHT = 300

const EDGES = [
  { edge: "n", className: "-top-1 inset-x-3 h-2 cursor-ns-resize" },
  { edge: "s", className: "-bottom-1 inset-x-3 h-2 cursor-ns-resize" },
  { edge: "e", className: "-right-1 inset-y-3 w-2 cursor-ew-resize" },
  { edge: "w", className: "-left-1 inset-y-3 w-2 cursor-ew-resize" },
  { edge: "nw", className: "-top-1 -left-1 size-4 cursor-nwse-resize" },
  { edge: "ne", className: "-top-1 -right-1 size-4 cursor-nesw-resize" },
  { edge: "sw", className: "-bottom-1 -left-1 size-4 cursor-nesw-resize" },
  { edge: "se", className: "-bottom-1 -right-1 size-4 cursor-nwse-resize" },
]

const dockIcon = (appId: string) =>
  document.querySelector(`[data-dock-id="${appId}"]`)?.getBoundingClientRect()

// The transform that shrinks this window onto its Dock icon, used for the first open.
// Measured from the untransformed frame so it stays right after the window has been dragged.
function toIcon(frame: HTMLElement, appId: string) {
  const icon = dockIcon(appId)
  const box = frame.getBoundingClientRect()
  if (!icon) {
    return { x: 0, y: 0, scale: 0.9 }
  }

  return {
    x: icon.left + icon.width / 2 - (box.left + box.width / 2),
    y: icon.top + icon.height / 2 - (box.top + box.height / 2),
    scale: icon.width / box.width,
  }
}

// Desktop owns the stack: `zIndex` and `focused` come from its z-order, `hidden` from Hide (and from Show All Windows
// for other apps), `slot` is where Show All Windows puts this window, `cascade` staggers new windows. `compact` is for
// apps with a short title bar (Terminal), which pull the traffic lights up into it. `frame` is where a window restored
// after a refresh sits and `restored` marks such a window; `onFrame` hears where the window ends up after each drag or resize
function Window({
  appId,
  title,
  compact,
  state,
  width,
  height,
  frame,
  restored,
  onFrame,
  zIndex,
  focused,
  hidden,
  cascade,
  slot,
  onFocus,
  onClose,
  onMinimize,
  children,
}: {
  appId: string
  title: string
  compact?: boolean
  state: WindowState
  width: number
  height: number
  frame?: Frame
  restored?: boolean
  onFrame: (frame: Frame) => void
  zIndex: number
  focused: boolean
  hidden: boolean
  cascade: number
  slot: Slot | null
  onFocus: () => void
  onClose: () => void
  onMinimize: () => void
  children: React.ReactNode
}) {
  const frameRef = React.useRef<HTMLDivElement>(null)
  const exposeRef = React.useRef<HTMLDivElement>(null)
  const surfaceRef = React.useRef<HTMLDivElement>(null)
  // A minimized window shows in Show All Windows' bottom row; picking it there opens it in place, no Genie
  const exposedRef = React.useRef(false)
  const dragControls = useDragControls()
  const reduceMotion = useReducedMotion()
  // Last state animated to. Skipping repeats keeps the effect idempotent under React dev's double run.
  // (Standalone `animate`, not useAnimate: useAnimate stops its animations on dev's simulated unmount.)
  const animatedRef = React.useRef<WindowState | null>(null)
  // The Genie in flight, if any: its strips, progress (0 window, 1 icon) and the tween driving it
  const genieRef = React.useRef<{
    render: (p: number) => void
    destroy: () => void
    p: number
    stop?: () => void
  } | null>(null)
  const slowRef = React.useRef(false) // Shift-click minimizes in slow motion, like macOS
  // Placed once, beside the widget column; after that the user owns the position via drag
  const [origin] = React.useState(() => {
    if (frame) {
      return fitFrame(frame, window.innerWidth, window.innerHeight)
    }
    const fitted = Math.min(width, window.innerWidth - 436) // keep clear of the widget column on narrow screens
    // Each new window steps down and right of the last, like macOS
    const step = cascade * 22
    return {
      width: fitted,
      left: Math.max(412, (window.innerWidth - fitted) / 2) + step,
      top: 64 + step,
      height,
    }
  })
  // Drag offset (motion's drag writes these) and the size; resizing from the top or left edge moves the offset too
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const w = useMotionValue(origin.width)
  const h = useMotionValue(origin.height)
  const report = () =>
    onFrame({ left: origin.left + x.get(), top: origin.top + y.get(), width: w.get(), height: h.get() })
  const [screen, setScreen] = React.useState<Screen>("window")
  // Where the window was before Full Screen or Zoom, to go back to
  const savedRef = React.useRef({ x: 0, y: 0, width: origin.width, height: origin.height })
  const resizeRef = React.useRef<{
    edge: string
    px: number
    py: number
    width: number
    height: number
    x: number
    y: number
  } | null>(null)

  function resize(event: React.PointerEvent) {
    const start = resizeRef.current
    if (!start) {
      return
    }
    const dx = event.clientX - start.px
    const dy = event.clientY - start.py
    let width = start.width
    let height = start.height
    if (start.edge.includes("e")) {
      width = Math.max(MIN_WIDTH, start.width + dx)
    }
    if (start.edge.includes("w")) {
      width = Math.max(MIN_WIDTH, start.width - dx)
      x.set(start.x + start.width - width)
    }
    if (start.edge.includes("s")) {
      height = Math.max(MIN_HEIGHT, start.height + dy)
    }
    if (start.edge.includes("n")) {
      // The top edge stops at the menu bar, like the title bar does when dragging
      const top = Math.max(
        34 - origin.top,
        start.y + start.height - Math.max(MIN_HEIGHT, start.height - dy)
      )
      height = start.y + start.height - top
      y.set(top)
    }
    w.set(width)
    h.set(height)
  }

  function fit(to: Screen) {
    if (screen === "window") {
      savedRef.current = { x: x.get(), y: y.get(), width: w.get(), height: h.get() }
    }
    // Zoom stops at the Dock's top edge (and leaves the 34px menu bar showing); a hidden Dock sits below the screen
    const dockTop = document.querySelector('[aria-label="Dock"]')?.getBoundingClientRect().top ?? innerHeight - 66
    const target = {
      window: savedRef.current,
      full: { x: -origin.left, y: -origin.top, width: innerWidth, height: innerHeight },
      zoomed: { x: -origin.left, y: 34 - origin.top, width: innerWidth, height: Math.min(dockTop - 6, innerHeight) - 34 },
    }[to]
    const move = reduceMotion ? { duration: 0 } : spring.move
    animate(x, target.x, move)
    animate(y, target.y, move)
    animate(w, target.width, move)
    animate(h, target.height, move)
    setScreen(to)
  }
  const toggleFullScreen = () => fit(screen === "full" ? "window" : "full")
  const toggleZoom = () => fit(screen === "window" ? "zoomed" : "window")

  // Dragging or resizing a zoomed window makes it an ordinary window again, like macOS
  const unzoom = () => screen === "zoomed" && setScreen("window")

  React.useEffect(() => {
    if (screen !== "full") {
      return
    }
    fullScreens++
    document.documentElement.setAttribute("data-fullscreen", "")
    // Full screen keeps fitting the screen when the browser window resizes
    const refit = () => {
      w.set(innerWidth)
      h.set(innerHeight)
    }
    addEventListener("resize", refit)
    return () => {
      removeEventListener("resize", refit)
      if (--fullScreens === 0) {
        document.documentElement.removeAttribute("data-fullscreen")
      }
    }
  }, [screen, w, h])

  // ⌃⌘F toggles full screen for the front window
  const toggleRef = React.useRef(toggleFullScreen)
  React.useEffect(() => {
    toggleRef.current = toggleFullScreen
  })
  React.useEffect(() => {
    if (!focused || state !== "open") {
      return
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.metaKey && !event.shiftKey && !event.altKey && event.key.toLowerCase() === "f") {
        event.preventDefault()
        toggleRef.current()
      }
    }
    addEventListener("keydown", onKeyDown)
    return () => removeEventListener("keydown", onKeyDown)
  }, [focused, state])

  // First open grows out of the Dock icon; minimize and restore play the Genie. A Dock click
  // mid-minimize reverses the Genie from wherever it is
  React.useLayoutEffect(() => {
    const frame = frameRef.current
    const surface = surfaceRef.current
    if (!frame || !surface || animatedRef.current === state) {
      return
    }
    const firstOpen = animatedRef.current === null
    animatedRef.current = state

    if (exposedRef.current && state === "open") {
      exposedRef.current = false
      return // already showing at its Show All Windows spot; the slot effect flies it home
    }

    if (reduceMotion) {
      animate(
        surface,
        { x: 0, y: 0, scale: 1, opacity: state === "open" ? 1 : 0 },
        { duration: 0.15 }
      )
      return
    }

    if (firstOpen && restored) {
      animate(surface, { opacity: 1 }, { duration: 0 }) // back after a refresh: it was already open, so no grow-in
      return
    }
    if (firstOpen) {
      const icon = toIcon(frame, appId)
      animate(
        surface,
        {
          x: [icon.x, 0],
          y: [icon.y, 0],
          scale: [icon.scale, 1],
          opacity: [0, 1],
        },
        { ...spring.default, opacity: { duration: 0.2 } }
      )
      return
    }

    const to = state === "minimized" ? 1 : 0
    let genie = genieRef.current
    const icon = dockIcon(appId)
    if (!genie) {
      const box = frame.getBoundingClientRect() // the frame only carries the drag offset, so this is the window's resting rect
      if (!icon || icon.top <= box.top) {
        // No icon to pour into (or the window sits below it): just fade
        animate(
          surface,
          { x: 0, y: 0, scale: 1, opacity: to ? 0 : 1 },
          { duration: 0.2 }
        )
        return
      }
      genie = { ...createGenie(surface, box, icon), p: 1 - to }
      genieRef.current = genie
    }
    // The strips stand in for the window until the Genie finishes opening (also cuts short a first open still in flight)
    animate(surface, { x: 0, y: 0, scale: 1, opacity: 0 }, { duration: 0 })
    genie.stop?.()
    genie.render(genie.p)

    const g = genie
    const slow = to === 1 && slowRef.current
    const tween = animate(g.p, to, {
      duration: (slow ? 5 : 0.5) * Math.abs(to - g.p),
      ease: "easeInOut",
      onUpdate: (p) => {
        g.p = p
        g.render(p)
      },
      onComplete: () => {
        g.destroy()
        genieRef.current = null
        if (to === 0) {
          animate(surface, { opacity: 1 }, { duration: 0 })
        }
      },
    })
    g.stop = () => tween.stop()
  }, [state, appId, reduceMotion, restored])

  // Show All Windows: fit the window into its slot, measured from where it sits now (drags included)
  const { left, top, width: slotWidth, height: slotHeight } = slot ?? {}
  React.useLayoutEffect(() => {
    const frame = frameRef.current
    const expose = exposeRef.current
    const surface = surfaceRef.current
    if (!frame || !expose || !surface) {
      return
    }
    const move = reduceMotion ? { duration: 0 } : spring.default

    if (left === undefined || top === undefined || !slotWidth || !slotHeight) {
      animate(expose, { x: 0, y: 0, scale: 1 }, move)
      if (exposedRef.current) {
        exposedRef.current = false
        animate(surface, { opacity: 0 }, { duration: 0.2 }) // still minimized: fades back out
      }
      return
    }

    const box = frame.getBoundingClientRect()
    animate(
      expose,
      {
        x: left + slotWidth / 2 - (box.left + box.width / 2),
        y: top + slotHeight / 2 - (box.top + box.height / 2),
        scale: Math.min(slotWidth / box.width, slotHeight / box.height, 0.85),
      },
      move
    )
    if (state === "minimized" && !exposedRef.current) {
      exposedRef.current = true
      animate(surface, { x: 0, y: 0, scale: 1, opacity: 1 }, { duration: 0.2 })
    }
  }, [left, top, slotWidth, slotHeight, state, reduceMotion])

  // Don't leave strips on the page if the window goes away mid-Genie
  React.useEffect(() => () => genieRef.current?.destroy(), [])

  async function close() {
    // macOS close: a quick shrink-and-fade in place, not back to the Dock
    if (surfaceRef.current) {
      await animate(
        surfaceRef.current,
        { scale: 0.96, opacity: 0 },
        { duration: reduceMotion ? 0.1 : 0.18, ease: "easeOut" }
      )
    }
    onClose()
  }

  return (
    <motion.div
      ref={frameRef}
      drag
      dragListener={false}
      dragControls={dragControls}
      dragMomentum={false}
      // Rubber-band against the menu bar: the title bar must never hide under it (DESIGN.md §6)
      dragConstraints={{ top: 34 - origin.top }}
      dragElastic={0.12}
      // Any click raises the window, like macOS
      onPointerDownCapture={onFocus}
      onPointerDown={(event) => {
        const target = event.target as Element
        if (
          !slot &&
          screen !== "full" && // a full-screen window doesn't move
          target.closest("[data-window-drag]") &&
          !target.closest("button, a, input")
        ) {
          dragControls.start(event)
        }
      }}
      // Only once the pointer moves: a press alone (the first half of a double-click) must leave Zoom to toggle back
      onDragStart={unzoom}
      onDragEnd={report}
      // Double-clicking the toolbar zooms, like macOS
      onDoubleClick={(event) => {
        const target = event.target as Element
        if (!slot && screen !== "full" && target.closest("[data-window-drag]") && !target.closest("button, a, input")) {
          toggleZoom()
        }
      }}
      className="fixed"
      style={{
        x,
        y,
        left: origin.left,
        top: origin.top,
        width: w,
        height: h,
        zIndex,
        // Hide is instant on macOS
        visibility: hidden ? "hidden" : undefined,
        pointerEvents: !hidden && (state === "open" || slot) ? "auto" : "none",
      }}
    >
      <div ref={exposeRef} className="size-full">
        <div
          ref={surfaceRef}
          role="dialog"
          aria-label={title}
          style={{ opacity: 0 }}
          // No background here: each app paints its own, so translucent sidebars show the desktop through them
          // Full screen squares the corners off, like macOS
          className={`relative size-full overflow-hidden transition-[border-radius] duration-300 ${screen === "full" ? "rounded-none" : "rounded-[16px]"} text-neutral-900 shadow-[0_22px_70px_4px_rgb(0_0_0/0.35),0_0_0_0.5px_rgb(0_0_0/0.3)] dark:text-neutral-100 dark:shadow-[0_22px_70px_4px_rgb(0_0_0/0.56),0_0_0_0.5px_rgb(0_0_0/0.6),inset_0_0_0_0.5px_rgb(255_255_255/0.15)]`}
        >
          <TrafficLights
            focused={focused}
            compact={compact}
            fullScreen={screen === "full"}
            onZoom={(event) => (event.altKey ? toggleZoom() : toggleFullScreen())}
            onClose={close}
            onMinimize={(event) => {
              slowRef.current = event.shiftKey
              onMinimize()
            }}
          />
          {children}
        </div>
        {slot && (
          // In Show All Windows the window is one big button: hover rings it, click (or Enter) picks it
          <button
            type="button"
            aria-label={`Show ${title}`}
            onClick={onFocus}
            className="absolute inset-0 z-30 rounded-[16px] outline-none hover:ring-[6px] hover:ring-tint focus-visible:ring-[6px] focus-visible:ring-tint"
          />
        )}
      </div>
      {state === "open" &&
        !slot &&
        screen !== "full" &&
        // Resize from any edge or corner. The grab strips straddle the edge, a little outside it, like macOS
        EDGES.map(({ edge, className }) => (
          <div
            key={edge}
            aria-hidden
            onPointerDown={(event) => {
              event.stopPropagation() // not a drag
              event.currentTarget.setPointerCapture(event.pointerId)
              unzoom()
              resizeRef.current = {
                edge,
                px: event.clientX,
                py: event.clientY,
                width: w.get(),
                height: h.get(),
                x: x.get(),
                y: y.get(),
              }
            }}
            onPointerMove={resize}
            onPointerUp={() => {
              resizeRef.current = null
              report()
            }}
            onPointerCancel={() => (resizeRef.current = null)}
            className={`absolute z-40 touch-none ${className}`}
          />
        ))}
    </motion.div>
  )
}

const LIGHT =
  "flex size-3 items-center justify-center rounded-full shadow-[inset_0_0_0_0.5px_rgb(0_0_0/0.2)] outline-none focus-visible:ring-2 focus-visible:ring-primary/60"

// Unfocused windows grey their lights out until you hover them, like macOS. Full class names, so Tailwind sees them
const GREY = "bg-black/15 dark:bg-white/20"
const LIGHT_COLORS = {
  close: [
    "bg-[#FF5F57]",
    `${GREY} group-hover/lights:bg-[#FF5F57] dark:group-hover/lights:bg-[#FF5F57]`,
  ],
  minimize: [
    "bg-[#FEBC2E]",
    `${GREY} group-hover/lights:bg-[#FEBC2E] dark:group-hover/lights:bg-[#FEBC2E]`,
  ],
  zoom: [
    "bg-[#28C840]",
    `${GREY} group-hover/lights:bg-[#28C840] dark:group-hover/lights:bg-[#28C840]`,
  ],
}
const color = (focused: boolean, light: keyof typeof LIGHT_COLORS) =>
  LIGHT_COLORS[light][focused ? 0 : 1]

function TrafficLights({
  focused,
  compact,
  fullScreen,
  onZoom,
  onClose,
  onMinimize,
}: {
  focused: boolean
  compact?: boolean
  fullScreen: boolean
  onZoom: (event: React.MouseEvent) => void
  onClose: () => void
  onMinimize: (event: React.MouseEvent) => void
}) {
  // Glyphs appear when hovering the group, like macOS
  return (
    <div className={`group/lights absolute z-20 flex gap-2 ${compact ? "top-2.5 left-2.5" : "top-5 left-5"}`}>
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className={`${LIGHT} ${color(focused, "close")}`}
      >
        <Glyph
          d="M3 3l6 6M9 3l-6 6"
          className="fill-none stroke-[#4D0000] stroke-[1.4]"
        />
      </button>
      <button
        type="button"
        aria-label="Minimize"
        onClick={onMinimize}
        // macOS can't minimize a full-screen window
        disabled={fullScreen}
        className={`${LIGHT} ${fullScreen ? GREY : color(focused, "minimize")}`}
      >
        <Glyph
          d="M2.5 6h7"
          className="fill-none stroke-[#985700] stroke-[1.4]"
        />
      </button>
      <button
        type="button"
        aria-label={fullScreen ? "Exit Full Screen" : "Enter Full Screen"}
        aria-keyshortcuts="Control+Meta+F"
        title="Option-click to zoom"
        onClick={onZoom}
        className={`${LIGHT} ${color(focused, "zoom")}`}
      >
        {/* Two filled triangles: pointing out to opposite corners to enter full screen, back in to exit, like macOS */}
        <Glyph
          d={fullScreen ? "M5.5 5.5h-3.5l3.5-3.5zM6.5 6.5h3.5l-3.5 3.5z" : "M3.5 3.5h4l-4 4zM8.5 8.5h-4l4-4z"}
          className="fill-[#006500]"
        />
      </button>
    </div>
  )
}

function Glyph({ d, className }: { d: string; className: string }) {
  return (
    <svg
      viewBox="0 0 12 12"
      aria-hidden
      className="size-2 opacity-0 group-hover/lights:opacity-100"
    >
      <path d={d} className={className} strokeLinecap="round" />
    </svg>
  )
}

export { Window, type WindowState }

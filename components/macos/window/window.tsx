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
import { fitFrame, type Frame } from "@/lib/window-session"

import { ResizeEdges } from "./resize-edges"
import { TrafficLights } from "./traffic-lights"
import { useScreen } from "./use-screen"
import { useWindowMotion, type WindowState } from "./use-window-motion"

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
  const dragControls = useDragControls()
  const reduceMotion = useReducedMotion()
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

  const { screen, toggleFullScreen, toggleZoom, unzoom } = useScreen({
    x,
    y,
    w,
    h,
    origin,
    reduceMotion,
    active: focused && state === "open",
  })
  useWindowMotion({ frameRef, exposeRef, surfaceRef, slowRef, appId, state, restored, slot, reduceMotion })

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
      {state === "open" && !slot && screen !== "full" && (
        <ResizeEdges x={x} y={y} w={w} h={h} minY={34 - origin.top} onStart={unzoom} onEnd={report} />
      )}
    </motion.div>
  )
}

export { Window }

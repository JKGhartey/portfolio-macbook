import * as React from "react"
import { animate } from "motion/react"

import type { Slot } from "@/lib/expose"
import { createGenie } from "@/lib/genie"
import { spring } from "@/lib/springs"

type WindowState = "open" | "minimized"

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

// How a window comes and goes: the first open grows out of its Dock icon, minimize and restore play the Genie, and Show
// All Windows flies it into its `slot`. `frameRef` carries the drag offset, `exposeRef` the Show All Windows transform,
// `surfaceRef` the window itself; `slowRef` is set while a Shift-click minimize should play in slow motion
function useWindowMotion({
  frameRef,
  exposeRef,
  surfaceRef,
  slowRef,
  appId,
  state,
  restored,
  slot,
  reduceMotion,
}: {
  frameRef: React.RefObject<HTMLDivElement | null>
  exposeRef: React.RefObject<HTMLDivElement | null>
  surfaceRef: React.RefObject<HTMLDivElement | null>
  slowRef: React.RefObject<boolean>
  appId: string
  state: WindowState
  restored?: boolean
  slot: Slot | null
  reduceMotion: boolean | null
}) {
  // A minimized window shows in Show All Windows' bottom row; picking it there opens it in place, no Genie
  const exposedRef = React.useRef(false)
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

  // A Dock click mid-minimize reverses the Genie from wherever it is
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
  }, [state, appId, reduceMotion, restored, frameRef, surfaceRef, slowRef])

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
  }, [left, top, slotWidth, slotHeight, state, reduceMotion, frameRef, exposeRef, surfaceRef])

  // Don't leave strips on the page if the window goes away mid-Genie
  React.useEffect(() => () => genieRef.current?.destroy(), [])
}

export { useWindowMotion, type WindowState }

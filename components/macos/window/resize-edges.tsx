import * as React from "react"
import type { MotionValue } from "motion/react"

import { resizeFrame, type ResizeStart } from "@/lib/window-resize"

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

// Resize from any edge or corner. The grab strips straddle the edge, a little outside it, like macOS. `x`/`y` are the
// window's drag offset, `w`/`h` its size; `minY` keeps the top edge below the menu bar
function ResizeEdges({
  x,
  y,
  w,
  h,
  minY,
  onStart,
  onEnd,
}: {
  x: MotionValue<number>
  y: MotionValue<number>
  w: MotionValue<number>
  h: MotionValue<number>
  minY: number
  onStart: () => void
  onEnd: () => void
}) {
  const startRef = React.useRef<(ResizeStart & { px: number; py: number }) | null>(null)

  function resize(event: React.PointerEvent) {
    const start = startRef.current
    if (!start) {
      return
    }
    const next = resizeFrame(start, event.clientX - start.px, event.clientY - start.py, minY)
    x.set(next.x)
    y.set(next.y)
    w.set(next.width)
    h.set(next.height)
  }

  return EDGES.map(({ edge, className }) => (
    <div
      key={edge}
      aria-hidden
      onPointerDown={(event) => {
        event.stopPropagation() // not a drag
        event.currentTarget.setPointerCapture(event.pointerId)
        onStart()
        startRef.current = {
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
        startRef.current = null
        onEnd()
      }}
      onPointerCancel={() => (startRef.current = null)}
      className={`absolute z-40 touch-none ${className}`}
    />
  ))
}

export { ResizeEdges }

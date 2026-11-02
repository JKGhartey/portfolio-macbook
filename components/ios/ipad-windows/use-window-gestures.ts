import * as React from "react"

import { clampFrame, resizeFrame, type Area, type Frame } from "@/lib/ipad-windows"

type Press = { x: number; y: number; frame: Frame; mode: "move" | "resize" }

// Dragging a window by its top strip and resizing it from the corner grabber, with a finger or a pointer. The frame
// follows 1:1 while held (`live`, also told to `onLive` so the Dock can get out of the way) and is handed to
// `onCommit` on release; a press that never moves commits nothing
function useWindowGestures(frame: Frame, area: Area, onCommit: (frame: Frame) => void, onLive: (frame: Frame | null) => void) {
  const [press, setPress] = React.useState<Press | null>(null)
  const [live, setLive] = React.useState<Frame | null>(null)

  const end = () => {
    if (live) {
      onCommit(live)
    }
    onLive(null)
    setPress(null)
    setLive(null)
  }
  const handlers = (mode: Press["mode"]) => ({
    onPointerDown(event: React.PointerEvent) {
      if (event.button === 0) {
        event.currentTarget.setPointerCapture(event.pointerId)
        setPress({ x: event.clientX, y: event.clientY, frame, mode })
      }
    },
    onPointerMove(event: React.PointerEvent) {
      if (press?.mode === mode) {
        const dx = event.clientX - press.x
        const dy = event.clientY - press.y
        const f = press.frame
        const next = mode === "move" ? clampFrame({ ...f, x: f.x + dx, y: f.y + dy }, area) : resizeFrame(f, dx, dy, area)
        setLive(next)
        onLive(next)
      }
    },
    onPointerUp: end,
    onPointerCancel: end,
  })

  return { live, move: handlers("move"), resize: handlers("resize") }
}

export { useWindowGestures }

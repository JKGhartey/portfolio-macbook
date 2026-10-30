"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"

import { clampFrame, type Area, type Frame } from "@/lib/ipad-windows"
import { spring } from "@/lib/springs"
import { cn } from "@/lib/utils"

import { useWindowGestures } from "./use-window-gestures"

// iPadOS 26's window controls: the Mac's three colours, drawn a little smaller, each with a finger-sized target
const LIGHTS = [
  { id: "close", color: "bg-[#FF5F57]" },
  { id: "minimize", color: "bg-[#FEBC2E]" },
  { id: "full", color: "bg-[#28C840]" },
] as const

// A frame from before a rotation or resize is never bigger than the area it's shown in; where it sits only has to
// keep its strip reachable, so a window dragged low hangs off the edge at its full size
const fit = (frame: Frame, area: Area) =>
  clampFrame({ ...frame, width: Math.min(frame.width, area.width), height: Math.min(frame.height, area.height) }, area)

// One iPadOS 26 window: drag it by the top strip, resize it from the bottom-right grabber, close, minimize or fill
// the screen from the lights. Any press brings it to the front. Its pointer events stop here, so a drag inside a
// window never pages or pulls down the home screen behind it
function IpadWindow({
  title,
  frame,
  full,
  minimized,
  area,
  zIndex,
  onFocus,
  onClose,
  onMinimize,
  onToggleFull,
  onFrame,
  children,
}: {
  title: string
  frame: Frame
  full: boolean
  minimized: boolean
  area: Area
  zIndex: number
  onFocus: () => void
  onClose: () => void
  onMinimize: () => void
  onToggleFull: () => void
  onFrame: (frame: Frame) => void
  children: React.ReactNode
}) {
  const reduceMotion = useReducedMotion()
  const ref = React.useRef<HTMLDivElement>(null)
  const shown = full ? { x: 0, y: 0, ...area } : fit(frame, area)
  const { live, move, resize } = useWindowGestures(shown, area, onFrame)
  const f = live ?? shown

  React.useEffect(() => ref.current?.focus({ preventScroll: true }), [])

  const actions = { close: onClose, minimize: onMinimize, full: onToggleFull }
  const labels = { close: `Close ${title}`, minimize: `Minimize ${title}`, full: full ? "Exit Full Screen" : "Enter Full Screen" }

  return (
    <motion.div
      ref={ref}
      role="dialog"
      aria-label={title}
      aria-hidden={minimized || undefined}
      inert={minimized}
      tabIndex={-1}
      onPointerDownCapture={onFocus}
      onFocusCapture={onFocus}
      onPointerDown={(event) => event.stopPropagation()}
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
      // Minimized windows stay mounted, so they come back as they were
      animate={minimized ? (reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.5, y: area.height / 2 }) : { opacity: 1, scale: 1, y: 0 }}
      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
      transition={reduceMotion ? { duration: 0.15 } : spring.snappy}
      style={{ left: f.x, top: f.y, width: f.width, height: f.height, zIndex }}
      className={cn(
        "pointer-events-auto absolute flex flex-col overflow-hidden bg-[#f2f2f7] text-foreground shadow-[0_0_0_0.5px_rgb(0_0_0/0.18),0_20px_60px_rgb(0_0_0/0.35)] outline-none dark:bg-black dark:shadow-[0_0_0_0.5px_rgb(255_255_255/0.2),0_20px_60px_rgb(0_0_0/0.6)]",
        full ? "rounded-none" : "rounded-[26px]",
        // Glides into full screen and back; a held drag or resize follows the finger with no lag
        !live && "transition-[left,top,width,height,border-radius] duration-300 ease-out motion-reduce:transition-none"
      )}
    >
      {/* Only the lights, as in iPadOS 26: the app below carries its own title */}
      <div {...move} className="relative flex h-9 shrink-0 touch-none items-center px-2 select-none">
        <div className="flex">
          {LIGHTS.map((light) => (
            <button
              key={light.id}
              type="button"
              aria-label={labels[light.id]}
              onPointerDown={(event) => event.stopPropagation()}
              onClick={actions[light.id]}
              className="group flex size-7 items-center justify-center outline-none"
            >
              <span
                className={cn(
                  "size-[13px] rounded-full shadow-[inset_0_0_0_0.5px_rgb(0_0_0/0.15)] group-focus-visible:ring-2 group-focus-visible:ring-tint group-active:brightness-75",
                  light.color
                )}
              />
            </button>
          ))}
        </div>
      </div>

      <div className="relative min-h-0 flex-1">{children}</div>

      {!full && (
        // The corner grabber: an arc hugging the rounded corner, with a target big enough for a thumb
        <div {...resize} aria-hidden className="absolute right-0 bottom-0 z-10 flex size-9 touch-none items-end justify-end p-1.5">
          <svg viewBox="0 0 16 16" className="size-4 fill-none stroke-black/35 stroke-[2.5] dark:stroke-white/40" strokeLinecap="round">
            <path d="M14 3v1a10 10 0 0 1-10 10H3" />
          </svg>
        </div>
      )}
    </motion.div>
  )
}

export { IpadWindow }

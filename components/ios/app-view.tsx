"use client"

import * as React from "react"
import {
  animate,
  motion,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react"

import { StatusBar } from "@/components/ios/status-bar"
import { spring } from "@/lib/springs"

// Closes the full-screen app the way the home swipe does, for a screen's own Cancel. Null in an iPad window, which
// has its own controls
const CloseApp = React.createContext<(() => void) | null>(null)

const mix = (from: number, to: number, t: number) => from + (to - from) * t

// A full-screen app. `progress` runs 0 (shrunk onto its icon) → 1 (full screen) and drives everything, so the
// home-indicator swipe can scrub it 1:1 and a release hands its velocity straight to the spring (DESIGN.md §7).
// The home screen reads the same value to zoom behind it
function AppView({
  title,
  rect,
  progress,
  ipad,
  onClosed,
  children,
}: {
  title: string
  rect: DOMRect // the icon it opened from, and shrinks back into
  progress: MotionValue<number>
  ipad: boolean
  onClosed: () => void
  children: React.ReactNode
}) {
  const reduceMotion = useReducedMotion()
  const ref = React.useRef<HTMLDivElement>(null)
  const panned = React.useRef(false)
  const [viewport] = React.useState(() => ({ w: window.innerWidth, h: window.innerHeight }))

  // A non-uniform scale from the viewport onto the icon's rect; reduced motion keeps it full size and fades instead
  const at = (v: number) => (reduceMotion ? 1 : v)
  const x = useTransform(progress, (v) => mix(rect.x + rect.width / 2 - viewport.w / 2, 0, at(v)))
  const y = useTransform(progress, (v) => mix(rect.y + rect.height / 2 - viewport.h / 2, 0, at(v)))
  const scaleX = useTransform(progress, (v) => mix(rect.width / viewport.w, 1, at(v)))
  const scaleY = useTransform(progress, (v) => mix(rect.height / viewport.h, 1, at(v)))
  // Icon corners at the start, a card's while it's held mid-swipe, square once it fills the screen. Elliptical radii
  // divided by each axis's scale keep the corners round while the scale is non-uniform
  const borderRadius = useTransform(() => {
    const v = at(progress.get())
    const r = mix(rect.width * 0.2237, 32, v) * Math.min(1, (1 - v) / 0.1)
    return `${r / scaleX.get()}px / ${r / scaleY.get()}px`
  })
  // It materialises over its icon and dissolves back into it, so the icon itself never needs to move
  const opacity = useTransform(progress, reduceMotion ? [0, 1] : [0, 0.15], [0, 1])

  const close = React.useCallback(
    (velocity = 0) =>
      animate(progress, 0, reduceMotion ? { duration: 0.15 } : { ...spring.momentum, velocity }).then(onClosed),
    [progress, reduceMotion, onClosed]
  )
  const cancel = React.useCallback(() => void close(), [close])

  React.useEffect(() => {
    ref.current?.focus()
    const controls = animate(progress, 1, reduceMotion ? { duration: 0.15 } : spring.default)
    return () => controls.stop()
  }, [progress, reduceMotion])

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => event.key === "Escape" && close()
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [close])

  return (
    <motion.div
      ref={ref}
      role="dialog"
      aria-label={title}
      tabIndex={-1}
      style={{ x, y, scaleX, scaleY, borderRadius, opacity }}
      className="fixed inset-0 z-30 flex flex-col overflow-hidden bg-[#f2f2f7] text-foreground outline-none dark:bg-black"
    >
      <StatusBar ipad={ipad} />
      <div className="relative min-h-0 flex-1">
        <CloseApp value={cancel}>{children}</CloseApp>
      </div>
      {/* Swipe up to go home, 1:1 with the finger; a tap works too, for discoverability and keyboards */}
      <motion.button
        type="button"
        aria-label="Go Home"
        onPointerDown={() => (panned.current = false)}
        onPanStart={() => (panned.current = true)}
        onPan={(_, info) => progress.set(Math.min(1, Math.max(0.15, 1 + info.offset.y / (viewport.h * 0.5))))}
        onPanEnd={(_, info) => {
          const velocity = info.velocity.y / (viewport.h * 0.5)
          // Velocity decides first, position second (DESIGN.md §5.2)
          if (info.velocity.y < -300 || (info.velocity.y < 300 && progress.get() < 0.75)) {
            close(velocity)
          } else {
            animate(progress, 1, { ...spring.momentum, velocity })
          }
        }}
        onClick={() => !panned.current && close()}
        className="absolute inset-x-0 bottom-0 z-20 flex h-[34px] touch-none items-end justify-center pb-2 outline-none focus-visible:[&>span]:ring-2 focus-visible:[&>span]:ring-tint"
      >
        <span className="h-[5px] w-[134px] rounded-full bg-black dark:bg-white" />
      </motion.button>
    </motion.div>
  )
}

export { AppView, CloseApp }

"use client"

import * as React from "react"
import Image from "next/image"
import { X } from "lucide-react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { spring } from "@/lib/springs"
import type { Action, Banner } from "@/lib/tour"

// onDismiss: the X, which ends the tour. onExpire: the banner slid away by itself, which doesn't
type Props = { banner: Banner | null; onChoose: (action: Action) => void; onDismiss: () => void; onExpire: () => void }

// A Messages notification from "Jerome", top right under the menu bar near the screen's edge, like macOS's: it covers
// the desktop files' top while it shows, as macOS's does. It never takes focus. The live
// region stays mounted so screen readers hear each banner as it arrives
function TourBanner({ banner, onChoose, onDismiss, onExpire }: Props) {
  return (
    <div role="status" aria-live="polite" className="pointer-events-none fixed top-[42px] right-2.5 z-[36] hidden w-[340px] macos:flex">
      <AnimatePresence>
        {/* Keyed, so each banner starts with fresh hover and focus: a clicked banner never sees its pointerleave */}
        {banner && <Card key={banner.id} banner={banner} onChoose={onChoose} onDismiss={onDismiss} onExpire={onExpire} />}
      </AnimatePresence>
    </div>
  )
}

// One banner. It slides away after 8s of being seen: the timer waits while the pointer or keyboard focus is on it,
// and while the tab is in the background
function Card({ banner, onChoose, onDismiss, onExpire }: Props & { banner: Banner }) {
  const reduceMotion = useReducedMotion()
  const [hovered, setHovered] = React.useState(false)
  const [focused, setFocused] = React.useState(false)
  const visible = React.useSyncExternalStore(
    (change) => {
      document.addEventListener("visibilitychange", change)
      return () => document.removeEventListener("visibilitychange", change)
    },
    () => document.visibilityState === "visible",
    () => false
  )

  // The latest onExpire, so the desktop re-rendering (a window drag) doesn't restart the timer
  const expire = React.useRef(onExpire)
  React.useEffect(() => {
    expire.current = onExpire
  })
  React.useEffect(() => {
    if (hovered || focused || !visible) {
      return
    }
    const timer = setTimeout(() => expire.current(), 8000)
    return () => clearTimeout(timer)
  }, [hovered, focused, visible])

  return (
    <motion.div
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: 48 }}
      animate={{ opacity: 1, x: 0 }}
      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: 48 }}
      transition={reduceMotion ? { duration: 0.15 } : spring.snappy}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setFocused(false)}
      className="material-popover group pointer-events-auto relative flex w-full gap-2.5 rounded-2xl p-3 text-foreground"
    >
      <button
        type="button"
        aria-label="Dismiss"
        onClick={onDismiss}
        className="absolute -top-1.5 -left-1.5 flex size-5 items-center justify-center rounded-full bg-[var(--material-popover)] opacity-0 shadow-[0_0_0_0.5px_rgb(0_0_0/0.2),0_1px_3px_rgb(0_0_0/0.15)] backdrop-blur-xl outline-none group-focus-within:opacity-100 group-hover:opacity-100 focus-visible:ring-2 focus-visible:ring-tint"
      >
        <X aria-hidden className="size-3" strokeWidth={2.5} />
      </button>
      {/* The icon files hold square art at the top: crop to it, as the Dock does */}
      <Image src="/icons/Messages.png" alt="" width={36} height={47} className="size-9 shrink-0 object-cover object-top" />
      <div className="min-w-0 flex-1">
        <p className="flex justify-between text-[0.6875rem] text-neutral-500 dark:text-neutral-400">
          <span>Jerome</span>
          <span>now</span>
        </p>
        <p className="text-[0.8125rem] leading-snug font-semibold">{banner.title}</p>
        {banner.body && <p className="mt-0.5 text-[0.8125rem] leading-snug">{banner.body}</p>}
        <div className="mt-2 flex gap-1.5">
          {banner.actions.map((action) => (
            <button
              key={action.label}
              type="button"
              onClick={() => onChoose(action)}
              className="h-7 flex-1 rounded-lg bg-black/[0.06] px-2 text-[0.75rem] font-medium outline-none hover:bg-black/[0.1] focus-visible:ring-2 focus-visible:ring-tint dark:bg-white/[0.1] dark:hover:bg-white/[0.15]"
            >
              {action.label}
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  )
}

export { TourBanner }

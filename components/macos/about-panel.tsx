"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"

import { JgMark } from "@/components/macos/jg-mark"
import { OWNER, PROFILE } from "@/lib/profile"
import { spring } from "@/lib/springs"

// "About This Mac", for the portfolio: a small system panel, not an app window, so it never changes the menu bar's app
function AboutPanel({ onClose }: { onClose: () => void }) {
  const reduceMotion = useReducedMotion()
  const titleId = React.useId()

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) =>
      event.key === "Escape" && onClose()
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [onClose])

  return (
    <motion.div
      role="dialog"
      aria-labelledby={titleId}
      drag
      dragMomentum={false}
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
      transition={reduceMotion ? { duration: 0.15 } : spring.default}
      className="material-popover fixed top-[120px] left-[calc(50%-140px)] z-30 hidden w-[280px] flex-col items-center rounded-2xl px-6 pt-10 pb-6 text-center text-foreground macos:flex"
    >
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute top-3.5 left-3.5 size-3 rounded-full bg-[#FF5F57] shadow-[inset_0_0_0_0.5px_rgb(0_0_0/0.2)] outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
      />
      <span className="flex size-20 items-center justify-center rounded-[22.37%] bg-linear-to-b from-neutral-700 to-neutral-950 text-white shadow-[0_2px_6px_rgb(0_0_0/0.25)]">
        <JgMark className="size-11" />
      </span>
      <h2 id={titleId} className="mt-4 text-[1.375rem] font-semibold">
        {OWNER.name}
      </h2>
      <p className="text-[0.8125rem] text-neutral-500 dark:text-neutral-400">
        {OWNER.role}
      </p>
      <p className="mt-5 text-[0.75rem] text-neutral-500 dark:text-neutral-400">
        Built with Next.js, React, Motion and Base UI
      </p>
      <a
        href={PROFILE.source}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-1.5 rounded text-[0.75rem] text-tint underline-offset-2 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-primary/60"
      >
        View the source on GitHub
      </a>
    </motion.div>
  )
}

export { AboutPanel }

"use client"

import * as React from "react"
import { motion } from "motion/react"

import { JgMark } from "@/components/macos/jg-mark"
import { cn } from "@/lib/utils"

type PowerMode = "sleep" | "restart" | "shutdown"

// The j g menu's Sleep / Restart / Shut Down: a black screen over everything. Sleep wakes on any click or key;
// Shut Down "starts up" on one (the mark shows, then the desktop fades back); Restart shows the mark and reloads
function PowerOverlay({
  mode,
  onWake,
}: {
  mode: PowerMode
  onWake: () => void
}) {
  const [booting, setBooting] = React.useState(mode === "restart")

  function wake() {
    if (mode === "sleep") {
      onWake()
    } else if (mode === "shutdown" && !booting) {
      setBooting(true)
      setTimeout(onWake, 1000)
    }
  }
  const wakeRef = React.useRef(wake)
  React.useEffect(() => {
    wakeRef.current = wake
  })

  React.useEffect(() => {
    if (mode === "restart") {
      const id = setTimeout(() => location.reload(), 1200)
      return () => clearTimeout(id)
    }
  }, [mode])

  // Any key wakes it, and that key does nothing else (no theme flip, no shortcut)
  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      event.preventDefault()
      event.stopImmediatePropagation()
      wakeRef.current()
    }
    window.addEventListener("keydown", onKeyDown, { capture: true })
    return () =>
      window.removeEventListener("keydown", onKeyDown, { capture: true })
  }, [])

  return (
    <motion.div
      role="dialog"
      aria-modal
      aria-label={
        mode === "sleep"
          ? "Asleep. Click or press any key to wake"
          : "Shut down. Click or press any key to start up"
      }
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.6 } }}
      transition={{ duration: 0.5 }}
      // The waking press is swallowed here, so it never clicks whatever sits underneath
      onPointerDown={(event) => {
        event.preventDefault()
        event.stopPropagation()
        wake()
      }}
      className="fixed inset-0 z-[60] flex cursor-default items-center justify-center bg-black"
    >
      {mode !== "sleep" && (
        <JgMark
          className={cn(
            "size-16 text-white transition-opacity duration-500",
            booting ? "opacity-100" : "opacity-30"
          )}
        />
      )}
    </motion.div>
  )
}

export { PowerOverlay, type PowerMode }

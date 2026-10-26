"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { Bluetooth, Contrast, Moon, Plane, Signal, Sun, Wifi, type LucideIcon } from "lucide-react"
import { useTheme } from "next-themes"

import { spring } from "@/lib/springs"
import { cn } from "@/lib/utils"

const APPEARANCES: { id: string; label: string; icon: LucideIcon }[] = [
  { id: "light", label: "Light", icon: Sun },
  { id: "dark", label: "Dark", icon: Moon },
  { id: "system", label: "Auto", icon: Contrast },
]

// The connectivity toggles change nothing; like the Mac's pretend Settings panes they only remember themselves
const RADIOS = [
  { id: "plane", label: "Airplane Mode", icon: Plane, on: "bg-[#ff9500]", initial: false },
  { id: "cell", label: "Mobile Data", icon: Signal, on: "bg-[#34c759]", initial: true },
  { id: "wifi", label: "Wi-Fi", icon: Wifi, on: "bg-[#0a84ff]", initial: true },
  { id: "bt", label: "Bluetooth", icon: Bluetooth, on: "bg-[#0a84ff]", initial: true },
]

// iOS Control Center: drops in from the top-right corner over a heavy blur. Tap outside, swipe up or Esc closes it.
// Appearance is the real control, matching the Mac's (components/macos/control-center.tsx)
function ControlCenter({ open, onClose }: { open: boolean; onClose: () => void }) {
  const reduceMotion = useReducedMotion()
  const { theme, setTheme } = useTheme()
  const [radios, setRadios] = React.useState(() => Object.fromEntries(RADIOS.map((r) => [r.id, r.initial])))

  React.useEffect(() => {
    if (!open) {
      return
    }
    const onKeyDown = (event: KeyboardEvent) => event.key === "Escape" && onClose()
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-label="Control Center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={reduceMotion ? { duration: 0.15 } : spring.snappy}
          onClick={(event) => event.target === event.currentTarget && onClose()}
          onPanEnd={(_, info) => info.offset.y < -50 && onClose()}
          className="fixed inset-0 z-40 touch-none bg-black/35 px-6 pt-16 text-white backdrop-blur-2xl backdrop-saturate-150"
        >
          <motion.div
            initial={reduceMotion ? {} : { scale: 0.9, y: -24 }}
            animate={{ scale: 1, y: 0 }}
            exit={reduceMotion ? {} : { scale: 0.9, y: -24 }}
            transition={spring.snappy}
            className="mx-auto grid max-w-[340px] origin-top-right grid-cols-2 gap-4"
          >
            <div className="grid aspect-square grid-cols-2 place-items-center rounded-[32px] bg-white/15 p-3">
              {RADIOS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  aria-label={r.label}
                  aria-pressed={radios[r.id]}
                  onClick={() => setRadios((s) => ({ ...s, [r.id]: !s[r.id] }))}
                  className={cn(
                    "flex size-[58px] items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-white",
                    radios[r.id] ? r.on : "bg-white/20"
                  )}
                >
                  <r.icon aria-hidden className="size-6" strokeWidth={2.25} />
                </button>
              ))}
            </div>
            <div role="radiogroup" aria-label="Appearance" className="flex aspect-square flex-col justify-between rounded-[32px] bg-white/15 p-3">
              <p className="px-1 text-[0.8125rem] font-semibold">Appearance</p>
              {APPEARANCES.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  role="radio"
                  aria-checked={theme === a.id}
                  onClick={() => setTheme(a.id)}
                  className={cn(
                    "flex h-9 items-center gap-2 rounded-full px-3 text-[0.9375rem] font-medium outline-none focus-visible:ring-2 focus-visible:ring-white",
                    theme === a.id ? "bg-white text-black" : "bg-white/15"
                  )}
                >
                  <a.icon aria-hidden className="size-4" strokeWidth={2.25} />
                  {a.label}
                </button>
              ))}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export { ControlCenter }

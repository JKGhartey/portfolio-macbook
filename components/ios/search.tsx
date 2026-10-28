"use client"

import * as React from "react"
import Image from "next/image"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { Mic } from "lucide-react"

import { AppIcon, iosTitle, OPENS } from "@/components/ios/app-icon"
import { apps, ASK_ME_LIVE } from "@/lib/apps"
import { spring } from "@/lib/springs"

// What Search suggests before you type: the apps that open, then the portfolio's essentials
const SUGGESTED = ["projects", "about", "resume", "contact"]

// iOS Spotlight: swipe down on the home screen (or tap the Search pill). Finds apps by name, like the Mac's
// Spotlight (components/macos/spotlight.tsx); a result does exactly what its home-screen icon does.
// Anything typed can also go to Ask Me as a question, like iOS 26's "Search or Ask"
function Search({
  open,
  hidden,
  onClose,
  onOpen,
}: {
  open: boolean
  hidden: string[] // apps this device leaves off its home screen
  onClose: () => void
  onOpen: (id: string, rect: DOMRect, question?: string) => void
}) {
  const reduceMotion = useReducedMotion()
  const [query, setQuery] = React.useState("")
  const q = query.trim().toLowerCase()
  const shown = apps.filter((app) => !hidden.includes(app.id))
  const results = q
    ? shown.filter((app) => iosTitle(app).toLowerCase().includes(q) || app.title.toLowerCase().includes(q))
    : SUGGESTED.map((id) => shown.find((app) => app.id === id)!).filter(Boolean)

  function launch(id: string, rect: DOMRect) {
    if (OPENS.has(id) || shown.find((app) => app.id === id)?.url) {
      onClose()
      onOpen(id, rect)
    }
  }
  const askRef = React.useRef<HTMLButtonElement>(null)
  function ask() {
    onClose()
    onOpen("assistant", askRef.current!.firstElementChild!.getBoundingClientRect(), query.trim())
  }

  return (
    <AnimatePresence onExitComplete={() => setQuery("")}>
      {open && (
        <motion.div
          role="dialog"
          aria-label="Search"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={reduceMotion ? { duration: 0.15 } : spring.snappy}
          onClick={(event) => event.target === event.currentTarget && onClose()}
          onPanEnd={(_, info) => info.offset.y < -50 && onClose()}
          // iOS 26: the home screen stays readable behind a light frost, not a dark sheet
          className="fixed inset-0 z-40 touch-none bg-black/10 px-4 pt-[calc(env(safe-area-inset-top)+0.5rem)] text-white backdrop-blur-[3px]"
        >
          <motion.div
            initial={reduceMotion ? {} : { y: -16 }}
            animate={{ y: 0 }}
            exit={reduceMotion ? {} : { y: -16 }}
            transition={spring.snappy}
            className="mx-auto max-w-[600px]"
          >
            {/* A dark glass pill, no Cancel: tap outside, swipe up or Escape to leave */}
            <label className="flex h-14 items-center gap-3 rounded-full bg-black/75 pr-4 pl-6 shadow-[inset_0_1px_0_rgb(255_255_255/0.22),inset_0_0_0_1px_rgb(255_255_255/0.08),0_10px_30px_rgb(0_0_0/0.25)] backdrop-blur-xl focus-within:ring-2 focus-within:ring-white/50">
              <input
                autoFocus
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={(event) => {
                  // Return opens the first result, exactly as tapping it would, or asks when no app matches
                  if (event.key === "Enter" && results[0]) {
                    document.querySelector<HTMLElement>(`[data-search-result="${results[0].id}"] button`)?.click()
                  } else if (event.key === "Enter" && q && ASK_ME_LIVE) {
                    ask()
                  }
                  if (event.key === "Escape") onClose()
                }}
                enterKeyHint="go"
                placeholder={ASK_ME_LIVE ? "Search or Ask" : "Search"}
                aria-label={ASK_ME_LIVE ? "Search apps or ask a question" : "Search apps"}
                className="min-w-0 flex-1 bg-transparent text-[1.375rem] outline-none placeholder:text-white/55"
              />
              <Mic aria-hidden className="size-6 shrink-0 text-white/60" strokeWidth={1.75} />
            </label>

            {results.length > 0 && (
              <ul aria-label={q ? "Apps" : "Suggestions"} className="material-glass mt-4 grid grid-cols-4 gap-y-5 rounded-[32px] px-2 py-5">
                {results.map((app) => (
                  <li key={app.id} data-search-result={app.id} className="flex justify-center">
                    <AppIcon app={app} size={60} onOpen={launch} />
                  </li>
                ))}
              </ul>
            )}
            {q && ASK_ME_LIVE && (
              <button
                ref={askRef}
                type="button"
                onClick={ask}
                className="material-glass mt-4 flex w-full items-center gap-3 rounded-[24px] px-4 py-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-white active:brightness-90"
              >
                <span className="relative size-9 shrink-0 overflow-hidden rounded-[22.37%]">
                  <Image src="/icons/Siri.png" alt="" fill sizes="36px" className="object-cover object-top" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[1.0625rem] font-medium">Ask “{query.trim()}”</span>
                  <span className="block text-[0.8125rem] text-white/70">Ask Me</span>
                </span>
              </button>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export { Search }

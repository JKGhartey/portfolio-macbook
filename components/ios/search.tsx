"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { Search as SearchIcon } from "lucide-react"

import { AppIcon, iosTitle, OPENS } from "@/components/ios/app-icon"
import { apps } from "@/lib/apps"
import { spring } from "@/lib/springs"

// What Search suggests before you type: the apps that open, then the portfolio's essentials
const SUGGESTED = ["projects", "about", "resume", "contact"]

// iOS Spotlight: swipe down on the home screen (or tap the Search pill). Finds apps by name, like the Mac's
// Spotlight (components/macos/spotlight.tsx); a result does exactly what its home-screen icon does
function Search({
  open,
  hidden,
  onClose,
  onOpen,
}: {
  open: boolean
  hidden: string[] // apps this device leaves off its home screen
  onClose: () => void
  onOpen: (id: string, rect: DOMRect) => void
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
          className="fixed inset-0 z-40 touch-none bg-black/25 px-4 pt-14 text-white backdrop-blur-2xl backdrop-saturate-150"
        >
          <motion.div
            initial={reduceMotion ? {} : { y: -16 }}
            animate={{ y: 0 }}
            exit={reduceMotion ? {} : { y: -16 }}
            transition={spring.snappy}
            className="mx-auto max-w-[600px]"
          >
            <div className="flex items-center gap-3">
              <label className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full bg-white/20 px-3.5 focus-within:ring-2 focus-within:ring-white/60">
                <SearchIcon aria-hidden className="size-5 shrink-0 text-white/70" strokeWidth={2.25} />
                <input
                  autoFocus
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  onKeyDown={(event) => {
                    // Return opens the first result, exactly as tapping it would
                    if (event.key === "Enter" && results[0]) {
                      document.querySelector<HTMLElement>(`[data-search-result="${results[0].id}"] button`)?.click()
                    }
                  }}
                  enterKeyHint="go"
                  placeholder="Search"
                  aria-label="Search apps"
                  className="min-w-0 flex-1 bg-transparent text-[1.0625rem] outline-none placeholder:text-white/60"
                />
              </label>
              <button type="button" onClick={onClose} className="h-11 text-[1.0625rem] font-medium outline-none focus-visible:underline">
                Cancel
              </button>
            </div>

            <h2 className="mt-6 mb-3 px-1 text-[0.9375rem] font-semibold text-white/80">{q ? "Apps" : "Suggestions"}</h2>
            {results.length ? (
              <ul className="grid grid-cols-4 gap-y-5 rounded-[26px] bg-white/15 px-2 py-4">
                {results.map((app) => (
                  <li key={app.id} data-search-result={app.id} className="flex justify-center">
                    <AppIcon app={app} size={60} onOpen={launch} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="px-1 text-white/70">No Results for “{query.trim()}”</p>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export { Search }

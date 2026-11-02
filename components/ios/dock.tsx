"use client"

import * as React from "react"
import { Search as SearchIcon } from "lucide-react"

import { AppIcon } from "@/components/ios/app-icon"
import { useDockPeek } from "@/components/ios/use-dock-peek"
import type { App } from "@/lib/apps"
import { cn } from "@/lib/utils"

// The bottom of the home screen: iOS 26's Search pill (page dots while you swipe) and the Dock. The iPhone's sits in
// the home screen's column. The iPad's floats above its windows so it can peek over one, and tucks away while a
// window covers it (`covered`, use-dock-peek.ts); `ref` is its untransformed box, which the windows test against
function Dock({
  ref,
  ipad,
  apps,
  recent,
  iconSize,
  pages,
  current,
  paging,
  covered = false,
  inert,
  onSearch,
  onOpen,
}: {
  ref?: React.Ref<HTMLDivElement>
  ipad: boolean
  apps: App[]
  recent: App[]
  iconSize: number
  pages: number
  current: number
  paging: boolean
  covered?: boolean
  inert?: boolean
  onSearch: () => void
  onOpen: (id: string, rect: DOMRect) => void
}) {
  const { shown, dock, edge } = useDockPeek(covered)

  return (
    <div
      ref={ref}
      inert={inert}
      className={cn("shrink-0 select-none [-webkit-touch-callout:none]", ipad &&"fixed inset-x-0 bottom-0 z-[7] mx-auto w-fit pb-[env(safe-area-inset-bottom)]")}
    >
      <div
        {...dock}
        className={cn(
          "transition-[translate,opacity] duration-300 ease-out motion-reduce:transition-none",
          !shown && "pointer-events-none translate-y-full opacity-0"
        )}
      >
        <div className="flex h-12 items-center justify-center">
          <button
            type="button"
            onClick={onSearch}
            aria-label="Search"
            className="material-dock flex h-8 items-center gap-1.5 rounded-full px-3.5 text-[0.8125rem] font-semibold text-white outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            {paging && pages > 1 ? (
              <span className="flex gap-2 px-1">
                {Array.from({ length: pages }, (_, i) => (
                  <span key={i} className={cn("size-[7px] rounded-full", i === current ? "bg-white" : "bg-white/40")} />
                ))}
              </span>
            ) : (
              <>
                <SearchIcon aria-hidden className="size-3.5" strokeWidth={2.75} />
                Search
              </>
            )}
          </button>
        </div>

        <nav
          aria-label="Dock"
          className={cn(
            "material-dock mb-2 flex items-center text-white",
            ipad ? "mx-auto mb-4 gap-5 rounded-[32px] px-4 py-3.5" : "mx-3 justify-around rounded-[36px] py-4"
          )}
        >
          {apps.map((app) => (
            <AppIcon key={app.id} app={app} size={iconSize} label={false} onOpen={onOpen} />
          ))}
          {recent.length > 0 && <span aria-hidden className="h-12 w-px bg-white/40" />}
          {recent.map((app) => (
            <AppIcon key={app.id} app={app} size={iconSize} label={false} onOpen={onOpen} />
          ))}
        </nav>
      </div>
      {/* The bottom edge under the Dock, while it's tucked away: swipe up (or point at it) to bring it back. Only the
          Dock's width, so a window's corner grabber at the bottom of the screen stays free */}
      {!shown && <div {...edge} aria-hidden className="absolute inset-x-0 bottom-0 h-4 touch-none" />}
    </div>
  )
}

export { Dock }

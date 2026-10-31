"use client"

import * as React from "react"
import Image from "next/image"
import { Dialog } from "@base-ui/react/dialog"

import { cn } from "@/lib/utils"

import { GLASS } from "./catalog"
import { ResultsPanel } from "./results-panel"
import { ScopeList } from "./scope-list"
import { SearchField } from "./search-field"
import { useSpotlight } from "./use-spotlight"

// Trade-off: only apps are searchable; Files, Actions and Clipboard open empty until projects, actions and a
// clipboard history exist to search
function Spotlight({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const inputRef = React.useRef<HTMLTextAreaElement>(null)
  const s = useSpotlight(() => onOpenChange(false), inputRef)

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next)
        s.reset()
      }}
    >
      <Dialog.Portal>
        <Dialog.Popup
          initialFocus={inputRef}
          aria-label="Spotlight"
          className="fixed top-[16vh] left-1/2 z-50 w-[600px] max-w-[calc(100vw-32px)] -translate-x-1/2 text-foreground transition-[opacity,scale] duration-150 outline-none data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:data-starting-style:scale-100"
        >
          <SearchField s={s} inputRef={inputRef} />
          {s.ask && (
            // Nothing matched: Tahoe offers the full results in Finder; here that's Projects
            <button
              type="button"
              onClick={() => s.launch("projects")}
              className={cn(
                "mx-auto mt-3 flex h-11 items-center gap-2.5 rounded-full px-4 text-[0.9375rem] outline-none focus-visible:ring-2 focus-visible:ring-selection/60 dark:bg-[rgb(20_20_20/0.88)]",
                GLASS
              )}
            >
              <Image src="/icons/Finder.png" alt="" width={26} height={26} />
              Show Results
            </button>
          )}
          {s.idle && <ScopeList s={s} />}
          {(s.results.length > 0 || s.current) && <ResultsPanel s={s} />}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

export { Spotlight }

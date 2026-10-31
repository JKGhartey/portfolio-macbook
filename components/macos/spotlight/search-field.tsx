import * as React from "react"
import { Mic } from "lucide-react"

import { ASK_ME_LIVE } from "@/lib/apps"
import { cn } from "@/lib/utils"

import { AppIcon } from "./app-icon"
import { GLASS } from "./catalog"
import type { SpotlightState } from "./use-spotlight"

// The query's text box and the copy under it must wrap identically, so they share every text style
const FIELD =
  "col-start-1 row-start-1 text-[1.625rem]/8 whitespace-pre-wrap [overflow-wrap:anywhere]"

// The glass capsule: the scope's glyph, the query (with Tahoe's inline completion), and the top hit's icon
function SearchField({ s, inputRef }: { s: SpotlightState; inputRef: React.RefObject<HTMLTextAreaElement | null> }) {
  const { query, current, completion, ask, top, rows, activeId } = s
  return (
    // One line is a 72px pill; more lines keep the 36px corners
    <div
      className={cn(
        "flex items-start gap-3.5 rounded-[36px] py-5 pr-8",
        current ? "pl-6" : "pl-10",
        GLASS
      )}
    >
      {current && (
        // Tahoe shows the scope's glyph at the field's start; clicking it goes back to all of Spotlight
        <button
          type="button"
          aria-label={`Leave ${current.label}`}
          onClick={() => s.pick(null)}
          className="-mx-1 flex h-8 shrink-0 items-center rounded-full px-1 text-neutral-500 outline-none focus-visible:ring-2 focus-visible:ring-selection/60"
        >
          <current.icon
            aria-hidden
            className="size-7"
            strokeWidth={1.75}
          />
        </button>
      )}
      {/* A long query wraps and the capsule grows. The text box sits over a copy of the query that sets
          the height and carries the grey "— Open" / "— Ask Me" after it, so the suffix wraps along */}
      <div className="grid min-w-0 flex-1">
        <div aria-hidden className={cn(FIELD, "pointer-events-none")}>
          <span className="invisible">{query}</span>
          {completion !== null ? (
            <span className="rounded-md bg-black/10 box-decoration-clone dark:bg-white/15">
              {completion}
              <span className="text-neutral-500"> — Open</span>
            </span>
          ) : (
            ask && <span className="text-neutral-500"> — Ask Me</span>
          )}
        </div>
        <textarea
          ref={inputRef}
          value={query}
          onChange={(event) => s.onChange(event.target.value)}
          onKeyDown={s.onKeyDown}
          placeholder={current?.label ?? (ASK_ME_LIVE ? "Search or Ask" : "Search")}
          aria-label={
            current ? `Search ${current.label}` : "Spotlight Search"
          }
          role="combobox"
          aria-expanded={rows > 0}
          aria-controls="spotlight-results"
          aria-activedescendant={activeId && `spotlight-${activeId}`}
          rows={1}
          className={cn(
            FIELD,
            "resize-none overflow-hidden bg-transparent outline-none placeholder:text-neutral-500"
          )}
        />
      </div>
      <div className="flex h-8 shrink-0 items-center">
        {top ? (
          <AppIcon app={top} size={32} />
        ) : (
          !ask && (
            // Trade-off: decorative; there's no dictation to hand the voice to
            <Mic
              aria-hidden
              className="size-6 text-neutral-500"
              strokeWidth={1.5}
            />
          )
        )}
      </div>
    </div>
  )
}

export { SearchField }

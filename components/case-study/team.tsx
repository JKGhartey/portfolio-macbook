"use client"

import * as React from "react"

import type { CaseStudy } from "@/lib/case-studies"
import { cn } from "@/lib/utils"

// Who built it, as a contact list: initials avatar, name, role. The owner comes first, marked "me". `member` is the
// person whose card was opened: highlighted and scrolled into view, like Contacts selecting a card
function Team({ study, member }: { study: CaseStudy; member?: number }) {
  const selectedRef = React.useRef<HTMLLIElement>(null)

  React.useEffect(() => {
    selectedRef.current?.scrollIntoView({ block: "nearest" })
  }, [member])

  return (
    <div className="h-full overflow-y-auto bg-white px-4 py-3 dark:bg-[#1e1e1e]">
      <ul className="mx-auto max-w-[560px]">
        {study.team.map((m, i) => {
          const selected = i === member
          return (
            <li
              key={m.name}
              ref={selected ? selectedRef : undefined}
              aria-current={selected ? "true" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-lg px-2 py-2.5",
                selected ? "bg-selection text-white" : "border-b border-black/[0.06] last:border-0 dark:border-white/[0.08]"
              )}
            >
              <span
                aria-hidden
                className="flex size-10 shrink-0 items-center justify-center rounded-full bg-linear-to-b from-neutral-400 to-neutral-500 text-[0.875rem] font-semibold text-white"
              >
                {m.initials}
              </span>
              <span className="min-w-0">
                <span className="block truncate text-[0.9375rem] font-semibold">
                  {m.name}
                  {m.me && <span className={cn("font-normal", selected ? "text-white/85" : "text-tint")}> · me</span>}
                </span>
                <span
                  className={cn(
                    "block truncate text-[0.8125rem]",
                    selected ? "text-white/85" : "text-neutral-500 dark:text-neutral-400"
                  )}
                >
                  {m.role}
                </span>
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export { Team }

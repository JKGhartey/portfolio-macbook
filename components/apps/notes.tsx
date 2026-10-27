"use client"

import * as React from "react"

import { BlockView } from "@/components/case-study/read-me"
import genie from "@/content/notes/genie.md"
import springs from "@/content/notes/springs.md"
import tourNotifications from "@/content/notes/tour-notifications.md"
import twoShells from "@/content/notes/two-shells.md"
import workingWithAi from "@/content/notes/working-with-ai.md"
import { parseMarkdown } from "@/lib/markdown"
import { cn } from "@/lib/utils"

// Short engineering write-ups on how this site works. Prose lives in content/notes/*.md.
// Drafted from the code; the owner to rewrite in their own voice
// The AI note comes first: Notes opens on it, and it's the guided tour's AI stop (lib/tour.ts)
const NOTES = [
  { title: "How I work with AI", body: workingWithAi },
  { title: "Notifications that lead the way", body: tourNotifications },
  { title: "Interruptible springs", body: springs },
  { title: "Faking the Genie effect", body: genie },
  { title: "One page, two operating systems", body: twoShells },
]

const preview = (md: string) => md.slice(0, 120).replace(/[`*_]/g, "")

// The Notes app: the list beside the open note, like Apple Notes. `compact` (phones) shows one at a time
function Notes({ compact }: { compact?: boolean }) {
  const [open, setOpen] = React.useState<number | null>(compact ? null : 0)
  const note = open === null ? null : NOTES[open]
  const blocks = React.useMemo(() => (note ? parseMarkdown(note.body) : []), [note])

  return (
    <div className="flex h-full bg-white dark:bg-[#1e1e1e]">
      {(!compact || !note) && (
        <nav
          aria-label="Notes"
          className={cn("shrink-0 overflow-y-auto p-2", compact ? "flex-1" : "w-[240px] border-r border-black/[0.07] dark:border-white/10")}
        >
          {NOTES.map((n, i) => (
            <button
              key={n.title}
              type="button"
              aria-current={i === open || undefined}
              onClick={() => setOpen(i)}
              className="block w-full rounded-lg px-3 py-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-tint aria-current:bg-[#ffd52e]/45 dark:aria-current:bg-[#ffd52e]/25"
            >
              <span className="block truncate text-[0.875rem] font-semibold">{n.title}</span>
              <span className="mt-0.5 line-clamp-2 text-[0.75rem] text-neutral-500 dark:text-neutral-400">
                {preview(n.body)}
              </span>
            </button>
          ))}
        </nav>
      )}
      {note && (
        <div className="min-w-0 flex-1 overflow-y-auto">
          {compact && (
            <button
              type="button"
              onClick={() => setOpen(null)}
              className="px-5 pt-3 text-[1.0625rem] text-[#e0a800] outline-none focus-visible:ring-2 focus-visible:ring-tint"
            >
              ‹ Notes
            </button>
          )}
          <article className={cn("mx-auto max-w-[640px] pb-16 text-[0.9375rem] leading-relaxed", compact ? "px-5 pt-3" : "px-8 pt-5")}>
            <h1 className="text-[1.625rem] leading-tight font-bold">{note.title}</h1>
            {blocks.map((block, i) => (
              <BlockView key={i} block={block} />
            ))}
          </article>
        </div>
      )}
    </div>
  )
}

export { Notes }

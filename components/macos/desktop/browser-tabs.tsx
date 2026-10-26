import { X } from "lucide-react"

import { Browser } from "@/components/case-study/browser"
import { closeTab, project, type Doc } from "@/lib/case-studies"
import { cn } from "@/lib/utils"

// Safari's tab bar, always showing. Every tab stays mounted, so switching back doesn't reload it.
// `onDoc(null)` closes the window (the last tab)
function BrowserTabs({ doc, active, onDoc }: { doc: Doc; active: boolean; onDoc: (doc: Doc | null) => void }) {
  const tabs = doc.tabs ?? [doc.slug]
  return (
    <div className="flex h-full flex-col">
      <div role="tablist" className="flex shrink-0 gap-1 border-b border-black/[0.07] px-2 py-1.5 dark:border-white/10">
        {tabs.map((slug) => {
          const label = project(slug)!.site.label
          const selected = slug === doc.slug
          return (
            <div
              key={slug}
              className={cn(
                "group/tab relative flex h-7 min-w-0 flex-1 items-center justify-center rounded-md text-[0.75rem]",
                selected ? "bg-black/[0.07] font-medium dark:bg-white/[0.12]" : "text-neutral-500 hover:bg-black/[0.04] dark:text-neutral-400 dark:hover:bg-white/[0.06]"
              )}
            >
              <button
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => onDoc({ ...doc, slug })}
                className="h-full min-w-0 flex-1 truncate px-7 outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
              >
                {label}
              </button>
              <button
                type="button"
                aria-label={`Close ${label}`}
                onClick={() => onDoc(closeTab(doc, slug))}
                className="absolute left-1.5 flex size-4 items-center justify-center rounded-sm opacity-0 outline-none group-hover/tab:opacity-100 hover:bg-black/10 focus-visible:opacity-100 dark:hover:bg-white/15"
              >
                <X aria-hidden className="size-3" strokeWidth={2.25} />
              </button>
            </div>
          )
        })}
      </div>
      <div className="relative min-h-0 flex-1">
        {tabs.map((slug) => (
          <div key={slug} hidden={slug !== doc.slug} className="absolute inset-0">
            <Browser project={project(slug)!} active={active} />
          </div>
        ))}
      </div>
    </div>
  )
}

export { BrowserTabs }

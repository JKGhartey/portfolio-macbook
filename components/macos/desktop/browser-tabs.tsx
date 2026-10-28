import { Plus, X } from "lucide-react"

import { Browser } from "@/components/case-study/browser"
import { StartPage } from "@/components/case-study/start-page"
import { closeTab, openTab, START_PAGE } from "@/lib/browser-tabs"
import { project, type Doc } from "@/lib/case-studies"
import { cn } from "@/lib/utils"

const tabLabel = (slug: string) => (slug === START_PAGE ? "Start Page" : project(slug)!.site.title)

// Safari's tab bar, always showing, with + for a new Start Page. Every tab stays mounted, so switching back doesn't
// reload it. `onDoc(null)` closes the window (the last tab); `onOpenFile` opens a story from the Start Page
function BrowserTabs({
  doc,
  active,
  onDoc,
  onOpenFile,
}: {
  doc: Doc
  active: boolean
  onDoc: (doc: Doc | null) => void
  onOpenFile: (doc: Doc) => void
}) {
  const tabs = doc.tabs ?? [doc.slug]
  return (
    <div className="flex h-full flex-col">
      <div role="tablist" className="flex shrink-0 gap-1 border-b border-black/[0.07] px-2 py-1.5 dark:border-white/10">
        {tabs.map((slug) => {
          const label = tabLabel(slug)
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
        <button
          type="button"
          aria-label="New tab"
          onClick={() => onDoc(openTab(doc, START_PAGE))}
          className="flex size-7 shrink-0 items-center justify-center rounded-md text-neutral-500 outline-none hover:bg-black/[0.04] focus-visible:ring-2 focus-visible:ring-primary/60 dark:text-neutral-400 dark:hover:bg-white/[0.06]"
        >
          <Plus aria-hidden className="size-4" />
        </button>
      </div>
      <div className="relative min-h-0 flex-1">
        {tabs.map((slug) => (
          <div key={slug} hidden={slug !== doc.slug} className="absolute inset-0">
            {slug === START_PAGE ? (
              <div className="h-full overflow-y-auto bg-white px-10 pt-9 pb-10 dark:bg-[#1e1e1e]">
                <StartPage onSite={(site) => onDoc(openTab(doc, site))} onStory={(story) => onOpenFile({ kind: "readme", slug: story })} />
              </div>
            ) : (
              <Browser project={project(slug)!} active={active} />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

export { BrowserTabs }

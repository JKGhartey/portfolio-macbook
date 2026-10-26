import Image from "next/image"

import { SummaryCard } from "@/components/case-study/summary-card"
import { caseStudy, project } from "@/lib/case-studies"
import { cn } from "@/lib/utils"

import { FOLDER_ICON, type Entry } from "./entries"
import { EntryIcon } from "./entry-icon"

// Finder's Gallery view: the selected item large, every item in a strip underneath. A Read Me previews as its first
// page, the summary card
function GalleryView({
  entries,
  selected,
  onSelect,
  onOpen,
}: {
  entries: Entry[]
  selected: Entry
  onSelect: (entry: Entry) => void
  onOpen: (entry: Entry) => void
}) {
  return (
    <div className="flex h-full flex-col pt-[60px]">
      <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden px-8 py-4">
        <GalleryPreview entry={selected} />
      </div>
      <ul
        aria-label="Items"
        className="flex h-[92px] shrink-0 items-center gap-1 overflow-x-auto border-t border-black/[0.07] px-4 dark:border-white/10"
      >
        {entries.map((entry) => (
          <li key={entry.name}>
            <button
              type="button"
              aria-label={entry.name}
              aria-current={entry === selected ? "true" : undefined}
              onClick={() => onSelect(entry)}
              onDoubleClick={() => onOpen(entry)}
              onKeyDown={(event) => event.key === "Enter" && onOpen(entry)}
              className={cn(
                "flex size-[68px] items-center justify-center rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
                entry === selected && "bg-black/[0.08] dark:bg-white/[0.12]"
              )}
            >
              <EntryIcon entry={entry} size="strip" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

function GalleryPreview({ entry }: { entry: Entry }) {
  const doc = entry.file && "doc" in entry.file ? entry.file.doc : null
  const study = doc ? caseStudy(doc.slug) : undefined
  const screenshot = doc?.kind === "web" ? project(doc.slug)!.site.screenshot : undefined
  const caption = (title: string, detail?: string) => (
    <p className="mt-3 text-center">
      <span className="block text-[0.9375rem] font-semibold">{title}</span>
      {detail && <span className="block text-[0.8125rem] text-neutral-500 dark:text-neutral-400">{detail}</span>}
    </p>
  )

  if (study && entry.file?.kind === "readme") {
    return (
      <div className="max-h-full w-full max-w-[560px] overflow-y-auto rounded-lg bg-white p-5 shadow-[0_0_0_0.5px_rgb(0_0_0/0.12),0_4px_16px_rgb(0_0_0/0.1)] dark:bg-[#1e1e1e]">
        <h3 className="text-[1.25rem] leading-tight font-bold">{study.title}</h3>
        <div className="mt-3">
          <SummaryCard study={study} />
        </div>
      </div>
    )
  }
  // A side project's link has no screenshot yet: it shows its icon, below
  const src = entry.file?.kind === "image" ? entry.icon : screenshot
  if (src) {
    return (
      <div className="flex size-full flex-col items-center justify-center">
        <div className="relative min-h-0 w-full flex-1">
          <Image src={src} alt="" fill sizes="600px" className="object-contain" />
        </div>
        {caption(entry.name, entry.kind)}
      </div>
    )
  }
  return (
    <div className="flex flex-col items-center">
      <span className="relative size-32">
        <Image
          src={entry.icon}
          alt=""
          fill
          sizes="128px"
          className={entry.icon === FOLDER_ICON ? "object-cover object-top" : "object-contain"}
        />
      </span>
      {caption(
        entry.name,
        doc?.member !== undefined
          ? study!.team[doc.member].role
          : (entry.comment ?? entry.item?.tags.join(", ") ?? entry.kind)
      )}
    </div>
  )
}

export { GalleryView }

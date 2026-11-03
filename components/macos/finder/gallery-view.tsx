import * as React from "react"
import Image from "next/image"

import { SummaryCard } from "@/components/case-study/summary-card"
import { caseStudy, project } from "@/lib/case-studies"
import { cn } from "@/lib/utils"

import { CaseOverview, coverOf } from "./case-overview"
import { fileEntry, FOLDER_ICON, type Entry } from "./entries"
import { EntryIcon } from "./entry-icon"
import { PageThumb } from "./page-thumb"

// Finder's Gallery view: the selected item large, every item in a strip underneath. A Read Me previews as its first
// page, the summary card; a case-study folder as its overview (case-overview.tsx), and as its cover in the strip so
// the three folders can be told apart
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
        <GalleryPreview entry={selected} onOpen={onOpen} />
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
              <EntryIcon entry={stripEntry(entry)} size="strip" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

// A case-study folder's strip icon is its cover screenshot
function stripEntry(entry: Entry): Entry {
  const cover = entry.item?.kind === "case" ? coverOf(entry.item.slug) : undefined
  return cover ? { ...entry, icon: cover, thumb: true } : entry
}

function GalleryPreview({ entry, onOpen }: { entry: Entry; onOpen: (entry: Entry) => void }) {
  if (entry.item?.kind === "case") {
    return (
      <CaseOverview
        name={entry.name}
        slug={entry.item.slug}
        onOpenReadMe={(slug) => onOpen(fileEntry({ name: "Read Me", kind: "readme", doc: { kind: "readme", slug } }))}
      />
    )
  }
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
  // A side project's Read Me has no summary card: it shows its first page
  if (doc && entry.file?.kind === "readme") {
    return (
      <div className="flex size-full flex-col items-center justify-center">
        <FittedPage slug={doc.slug} />
        {caption(entry.name, entry.kind)}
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

// A Read Me's first page, as tall as the preview area allows (the page is drawn at a pixel scale, so it's measured)
function FittedPage({ slug }: { slug: string }) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [height, setHeight] = React.useState(0)
  React.useLayoutEffect(() => {
    const el = ref.current!
    const observer = new ResizeObserver(() => setHeight(el.clientHeight))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  return (
    <div ref={ref} className="flex min-h-0 w-full flex-1 justify-center">
      {height > 0 && <PageThumb slug={slug} height={Math.min(height, 560)} />}
    </div>
  )
}

export { GalleryView }

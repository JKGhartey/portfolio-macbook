"use client"

import * as React from "react"
import Image from "next/image"
import { Menu } from "@base-ui/react/menu"
import {
  Briefcase,
  Check,
  ChevronDown,
  ChevronsUpDown,
  CircleX,
  Clock,
  Ellipsis,
  FileText,
  FolderOpen,
  GalleryThumbnails,
  Grid2x2,
  Laptop,
  LayoutGrid,
  List,
  Search,
  Share,
  Tag,
  Trash2,
  type LucideIcon,
} from "lucide-react"

import { SummaryCard } from "@/components/case-study/summary-card"
import { BackForward, Capsule, CAPSULE_BUTTON, CapsuleButton } from "@/components/macos/capsule"
import type { FinderState } from "@/components/macos/use-finder"
import {
  CASE_FOLDERS,
  caseStudy,
  filesOf,
  folderId,
  folderLabel,
  folderOf,
  folderProject,
  groupOf,
  project,
  SIDE_PROJECTS,
  type CaseFile,
  type Doc,
} from "@/lib/case-studies"
import { cn } from "@/lib/utils"

// Every project is a folder (lib/case-studies.ts). `href` is what Share hands out
type Item = { name: string; kind: "case" | "side"; tags: string[]; href: string; comment?: string; slug: string }

const ITEMS: Item[] = [
  ...CASE_FOLDERS.map((s): Item => ({
    name: s.name,
    kind: "case",
    tags: s.tags,
    href: `https://jeromeghartey.vercel.app/work/${s.slug}`,
    comment: s.comment,
    slug: s.slug,
  })),
  ...SIDE_PROJECTS.map((p): Item => ({ name: p.name, kind: "side", tags: p.tags, href: p.site.url, slug: p.slug })),
]

// What Share / Copy Link hands out when no project is selected
const PORTFOLIO_URL = "https://jeromeghartey.vercel.app"

const SECTIONS = [
  { kind: "case", title: "Case Studies", noun: "Case Study" },
  { kind: "side", title: "Side Projects", noun: "Folder" },
] as const

type SidebarIcon = React.ComponentType<{ className?: string; strokeWidth?: number }>

// Finder's "All Tags…" glyph (not in Lucide): two heavily overlapping rings, the left one in front.
// The back ring is masked out wherever the front ring covers it, so only its right-hand arc shows
function AllTagsIcon({ className, strokeWidth = 1.75 }: { className?: string; strokeWidth?: number }) {
  const maskId = React.useId()
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth}>
      <mask id={maskId}>
        <rect width="24" height="24" fill="white" />
        <circle cx="9.5" cy="12" r={6.5 + strokeWidth / 2 + 0.75} fill="black" stroke="none" />
      </mask>
      <circle cx="14.5" cy="12" r="6.5" mask={`url(#${maskId})`} />
      <circle cx="9.5" cy="12" r="6.5" />
    </svg>
  )
}

type Place = {
  id: string
  label: string
  hint?: string
  icon?: SidebarIcon
  muted?: boolean // grey icon, as Finder draws Locations (Favourites are accent blue)
  dot?: string
  filter?: (item: Item) => boolean
}

// macOS Finder's tags: color names in Finder's order. Light values are Apple's system colors; dark values were
// sampled from a Tahoe Finder screenshot. Each color quietly stands for one of the owner's tech tags (hover hint)
const TAG_COLORS = [
  { color: "Red", tech: "Next.js", dot: "bg-[#FF3B30] dark:bg-[#FF695E]" },
  { color: "Orange", tech: "E-commerce", dot: "bg-[#FF9500] dark:bg-[#FFC12C]" },
  { color: "Yellow", tech: "Landing Page", dot: "bg-[#FFCC00] dark:bg-[#FFF62A]" },
  { color: "Green", tech: "B2B SaaS", dot: "bg-[#28CD41] dark:bg-[#59FE71]" },
  { color: "Blue", tech: "React", dot: "bg-[#007AFF] dark:bg-[#2DA7FF]" },
  { color: "Purple", tech: "TypeScript", dot: "bg-[#AF52DE] dark:bg-[#E37CFF]" },
  { color: "Grey", tech: "FinTech", dot: "bg-[#8E8E93] dark:bg-[#B7B7BC]" },
]

const tagsOf = (item: Item) => TAG_COLORS.filter((t) => item.tags.includes(t.tech))

const TOP: Place[] = [{ id: "recents", label: "Recents", icon: Clock, filter: () => true }]
const FAVOURITES: Place[] = [
  { id: "case", label: "Case Studies", icon: Briefcase, filter: (i) => i.kind === "case" },
  { id: "side", label: "Side Projects", icon: FolderOpen, filter: (i) => i.kind === "side" },
  { id: "resume", label: "Résumé", icon: FileText },
]
const LOCATIONS: Place[] = [
  { id: "mac", label: "Jerome's MacBook", icon: Laptop, muted: true },
  { id: "bin", label: "Bin", icon: Trash2, muted: true },
]
const TAGS: Place[] = [
  ...TAG_COLORS.map((t) => ({
    id: `tag:${t.color}`,
    label: t.color,
    hint: `${t.tech} projects`,
    dot: t.dot,
    filter: (i: Item) => i.tags.includes(t.tech),
  })),
  { id: "tags", label: "All Tags…", icon: AllTagsIcon, muted: true, filter: (i: Item) => tagsOf(i).length > 0 },
]

const PLACES = [...TOP, ...FAVOURITES, ...LOCATIONS, ...TAGS]
// The places the menu bar's Go menu lists, as Finder's Go menu lists its sidebar favourites
const GO_PLACES = [...TOP, ...FAVOURITES]

// What a window showing this place is called (window lists, recent folders)
const placeLabel = (id: string) => folderLabel(id) ?? (PLACES.find((p) => p.id === id) ?? TOP[0]).label

type View = "icons" | "list" | "gallery"

const FOLDER_ICON = "/icons/Folder.png"
const FILE_ICONS: Record<CaseFile["kind"], { icon: string; kind: string }> = {
  readme: { icon: "/icons/Document.png", kind: "Document" },
  folder: { icon: FOLDER_ICON, kind: "Folder" },
  contact: { icon: "/icons/Contact Card.png", kind: "Contact Card" },
  image: { icon: "", kind: "PNG image" },
  web: { icon: "/icons/Web Link.png", kind: "Web Link" },
}

// One thing shown in the window: a project (in a place) or a file (inside a case-study folder)
type Entry = {
  name: string
  icon: string
  thumb?: boolean // a screenshot, drawn as a framed thumbnail
  kind: string // List view's Kind column
  comment?: string
  item?: Item
  file?: CaseFile
}

const itemEntry = (item: Item): Entry => ({
  name: item.name,
  icon: FOLDER_ICON,
  kind: SECTIONS.find((s) => s.kind === item.kind)!.noun,
  comment: item.comment,
  item,
})
const fileEntry = (file: CaseFile): Entry => ({
  name: file.name,
  icon: ("thumb" in file && file.thumb) || FILE_ICONS[file.kind].icon,
  thumb: "thumb" in file && !!file.thumb,
  kind: FILE_ICONS[file.kind].kind,
  file,
})

// Finder's Group By options that fit this data (no dates or sizes on projects)
const GROUPINGS = [
  { id: "none", label: "None" },
  { id: "name", label: "Name" },
  { id: "kind", label: "Kind" },
  { id: "tags", label: "Tags" },
] as const
type Grouping = (typeof GROUPINGS)[number]["id"]

type Group = { key: string; title: string | null; dot?: string; items: Item[]; showAll?: string }

function groupItems(items: Item[], grouping: Grouping): Group[] {
  const groups: Group[] = (() => {
    switch (grouping) {
      case "none":
        return [{ key: "all", title: null, items }]
      case "name": {
        // One group per first letter, alphabetical, like Finder's "Name" grouping
        const sorted = [...items].sort((a, b) => a.name.localeCompare(b.name))
        const letters = [...new Set(sorted.map((i) => i.name[0].toUpperCase()))]
        return letters.map((l) => ({ key: l, title: l, items: sorted.filter((i) => i.name[0].toUpperCase() === l) }))
      }
      case "kind":
        return SECTIONS.map((s) => ({ key: s.kind, title: s.title, items: items.filter((i) => i.kind === s.kind), showAll: s.kind }))
      case "tags":
        // Each project sits under its first tag in Finder's color order, like Finder's "Tags" grouping
        return [
          ...TAG_COLORS.map((t) => ({
            key: t.color,
            title: t.color,
            dot: t.dot,
            items: items.filter((i) => tagsOf(i)[0]?.color === t.color),
          })),
          { key: "untagged", title: "No Tags", items: items.filter((i) => tagsOf(i).length === 0) },
        ]
    }
  })()
  return groups.filter((g) => g.items.length > 0)
}

// State comes from this window's entry in Desktop (use-finder.ts), shared with the menu bar
function Finder({ state, onOpenFile }: { state: FinderState; onOpenFile: (doc: Doc) => void }) {
  const { placeId, canBack, canForward, selected, view, grouping, searching, query } = state
  const { go, step, setView, setGrouping, setSearching, setQuery, select: setSelected } = state
  const [hud, setHud] = React.useState<string | null>(null)
  const searchRef = React.useRef<HTMLInputElement>(null)

  // Find focuses the search field and selects what's in it, like Finder's ⌘F
  React.useEffect(() => {
    if (state.findRequest) {
      searchRef.current?.focus()
      searchRef.current?.select()
    }
  }, [state.findRequest])

  React.useEffect(() => {
    if (!hud) {
      return
    }
    const id = setTimeout(() => setHud(null), 1400)
    return () => clearTimeout(id)
  }, [hud])

  const place = PLACES.find((p) => p.id === placeId) ?? TOP[0]
  const q = query.trim().toLowerCase()
  const items = (place.filter ? ITEMS.filter(place.filter) : []).filter(
    (i) => !q || i.name.toLowerCase().includes(q) || i.tags.some((t) => t.toLowerCase().includes(q))
  )
  // Inside a project folder (or a case study's Screenshots / Team subfolder) the window lists its files; grouping
  // doesn't apply
  const folder = folderOf(placeId)
  const study = folder ? folderProject(folder.slug)! : null
  const groups: (Omit<Group, "items"> & { entries: Entry[] })[] = (
    folder && study
      ? [
          {
            key: "files",
            title: null,
            entries: filesOf(study, folder.sub)
              .filter((f) => !q || f.name.toLowerCase().includes(q))
              .map(fileEntry),
          },
        ]
      : groupItems(items, grouping).map((g) => ({ ...g, entries: g.items.map(itemEntry) }))
  ).filter((g) => g.entries.length > 0)
  const entries = groups.flatMap((g) => g.entries)
  const selectedEntry = entries.find((e) => e.name === selected) ?? null
  // Share hands out the project when you're inside its folder (or its group's), else the selected project
  const top = study && (groupOf(study.slug) ?? study)
  const selectedItem = top ? (ITEMS.find((i) => i.slug === top.slug) ?? null) : (selectedEntry?.item ?? null)
  const shareUrl = selectedItem?.href ?? PORTFOLIO_URL

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setHud("Link Copied")
    } catch {
      setHud("Couldn't Copy Link")
    }
  }

  function open(entry: Entry) {
    // Like Finder, folders open in place; files open in their own windows
    if (entry.file?.kind === "folder") {
      go(entry.file.folder)
    } else if (entry.file) {
      onOpenFile(entry.file.doc)
    } else if (entry.item) {
      go(folderId(entry.item.slug))
    }
  }

  return (
    <div className="flex h-full">
      {/* Translucent sidebar runs the full height; the traffic lights sit on top of it, like Finder */}
      <aside className="material-sidebar relative w-[200px] shrink-0 text-[0.8125rem]">
        {/* Scroll edge under the traffic lights: items fade and blur as they scroll up beneath them, like Tahoe */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-14 bg-linear-to-b from-[var(--material-sidebar)] via-[var(--material-sidebar)] to-transparent backdrop-blur-[3px] [mask-image:linear-gradient(black_45%,transparent)]"
        />
        <div data-window-drag className="h-full overflow-y-auto px-2.5 pt-14 pb-3 [scrollbar-width:none]">
          <SidebarGroup places={TOP} current={placeId} onPick={go} />
          <SidebarGroup title="Favourites" places={FAVOURITES} current={placeId} onPick={go} />
          <SidebarGroup title="Locations" places={LOCATIONS} current={placeId} onPick={go} />
          <SidebarGroup title="Tags" places={TAGS} current={placeId} onPick={go} />
        </div>
      </aside>

      <div className="relative min-w-0 flex-1 bg-white dark:bg-[#262626]">
        {/* Tahoe-style toolbar: floats over the content, which scrolls under a soft blurred edge */}
        <header data-window-drag className="absolute inset-x-0 top-0 z-10 flex h-[60px] items-center gap-2 px-3">
          <span
            aria-hidden
            className="absolute inset-0 -z-10 bg-linear-to-b from-white via-white/85 to-white/0 backdrop-blur-[6px] [mask-image:linear-gradient(to_bottom,black_55%,transparent)] dark:from-[#262626] dark:via-[#262626]/85 dark:to-[#262626]/0"
          />
          <BackForward canBack={canBack} canForward={canForward} onStep={step} />
          <h2 className="ml-1 min-w-0 truncate text-[1.0625rem] font-bold">{folderLabel(placeId) ?? place.label}</h2>

          <div className="ml-auto flex shrink-0 items-center gap-1.5">
            <Capsule>
              <ToolbarMenu
                label="View"
                icon={{ icons: Grid2x2, list: List, gallery: GalleryThumbnails }[view]}
                trailing={ChevronsUpDown}
              >
                <Menu.RadioGroup value={view} onValueChange={(v: View) => setView(v)}>
                  <RadioRow value="icons">as Icons</RadioRow>
                  <RadioRow value="list">as List</RadioRow>
                  <RadioRow value="gallery">as Gallery</RadioRow>
                </Menu.RadioGroup>
              </ToolbarMenu>
            </Capsule>
            <Capsule>
              <ToolbarMenu label="Group by" icon={LayoutGrid} trailing={ChevronDown}>
                {/* Base UI requires a GroupLabel inside its group */}
                <Menu.RadioGroup value={grouping} onValueChange={(v: Grouping) => setGrouping(v)}>
                  <Menu.GroupLabel className={LABEL}>Group By</Menu.GroupLabel>
                  {GROUPINGS.map((g) => (
                    <RadioRow key={g.id} value={g.id}>
                      {g.label}
                    </RadioRow>
                  ))}
                </Menu.RadioGroup>
              </ToolbarMenu>
            </Capsule>
            <Capsule>
              <ToolbarMenu label="Share" icon={Share}>
                <Menu.Group>
                  <Menu.GroupLabel className={LABEL}>{selectedItem?.name ?? "This Portfolio"}</Menu.GroupLabel>
                  <Menu.Item className={ROW} onClick={copyLink}>
                    Copy Link
                  </Menu.Item>
                  <Menu.LinkItem
                    className={ROW}
                    href={`mailto:?subject=${encodeURIComponent(selectedItem?.name ?? "Jerome Ghartey's portfolio")}&body=${encodeURIComponent(shareUrl)}`}
                  >
                    Email Link
                  </Menu.LinkItem>
                </Menu.Group>
              </ToolbarMenu>
              {/* Visitors can't tag files here, so Tags jumps to a tag's projects instead */}
              <ToolbarMenu label="Tags" icon={Tag}>
                {TAGS.map((t) => (
                  <Menu.Item key={t.id} className={ROW} onClick={() => go(t.id)}>
                    {t.dot ? (
                      <span aria-hidden className={cn("size-2.5 rounded-full", t.dot)} />
                    ) : (
                      <span aria-hidden className="size-2.5" />
                    )}
                    {t.label}
                  </Menu.Item>
                ))}
              </ToolbarMenu>
              <ToolbarMenu label="More" icon={Ellipsis}>
                <Menu.Item className={ROW} disabled={!selectedEntry} onClick={() => selectedEntry && open(selectedEntry)}>
                  Open
                </Menu.Item>
                <Menu.Item className={ROW} onClick={copyLink}>
                  Copy Link
                </Menu.Item>
              </ToolbarMenu>
            </Capsule>
            <Capsule>
              {searching ? (
                <label className="flex h-8 items-center gap-1.5 pr-1 pl-2.5">
                  <Search aria-hidden className="size-4 shrink-0 text-neutral-500" strokeWidth={1.75} />
                  <input
                    ref={searchRef}
                    autoFocus
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Escape") {
                        setQuery("")
                        setSearching(false)
                      }
                    }}
                    onBlur={() => !query && setSearching(false)}
                    placeholder="Search"
                    aria-label="Search projects"
                    className="w-36 bg-transparent text-[0.8125rem] outline-none placeholder:text-neutral-500"
                  />
                  {query && (
                    <button
                      type="button"
                      aria-label="Clear search"
                      onClick={() => setQuery("")}
                      className="rounded-full text-neutral-400 outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
                    >
                      <CircleX className="size-4" strokeWidth={1.75} />
                    </button>
                  )}
                </label>
              ) : (
                <CapsuleButton label="Search" icon={Search} onClick={() => setSearching(true)} />
              )}
            </Capsule>
          </div>
        </header>

        {view === "gallery" && entries.length > 0 ? (
          <GalleryView
            entries={entries}
            selected={selectedEntry ?? entries[0]}
            onSelect={(e) => setSelected(e.name)}
            onOpen={open}
          />
        ) : (
          <div
            className="h-full overflow-y-auto pt-[60px] pb-4"
            onClick={(event) => event.target === event.currentTarget && setSelected(null)}
          >
            {view === "list" && groups.length > 0 && (
              <div className={cn(LIST_COLUMNS, "sticky top-0 z-[5] mx-4 border-b border-black/[0.07] bg-white px-3 py-1 text-[0.6875rem] font-medium text-neutral-500 dark:border-white/10 dark:bg-[#262626] dark:text-neutral-400")}>
                <span>Name</span>
                <span>Comments</span>
                <span>Kind</span>
              </div>
            )}
            {groups.map((group, i) => (
              <section
                key={group.key}
                className={cn("px-4 pt-3 pb-2", i > 0 && "border-t border-black/[0.07] dark:border-white/10")}
              >
                {group.title && (
                  <div className="flex items-baseline justify-between px-1 pb-2">
                    <h3 className="flex items-center gap-2 text-[0.9375rem] font-semibold text-neutral-500 dark:text-neutral-400">
                      {group.dot && <span aria-hidden className={cn("size-2.5 rounded-full", group.dot)} />}
                      {group.title}
                    </h3>
                    {group.showAll && placeId !== group.showAll && (
                      <button
                        type="button"
                        onClick={() => go(group.showAll!)}
                        className="rounded text-[0.8125rem] text-neutral-500 outline-none hover:text-neutral-800 focus-visible:ring-2 focus-visible:ring-primary/60 dark:text-neutral-400 dark:hover:text-neutral-200"
                      >
                        Show All ({ITEMS.filter((it) => it.kind === group.showAll).length})
                      </button>
                    )}
                  </div>
                )}
                {view === "list" ? (
                  <div>
                    {group.entries.map((entry) => (
                      <ListRow
                        key={entry.name}
                        entry={entry}
                        selected={selected === entry.name}
                        onSelect={() => setSelected(entry.name)}
                        onOpen={() => open(entry)}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="grid grid-cols-[repeat(auto-fill,minmax(112px,1fr))] gap-y-2">
                    {group.entries.map((entry) => (
                      <FileItem
                        key={entry.name}
                        entry={entry}
                        selected={selected === entry.name}
                        onSelect={() => setSelected(entry.name)}
                        onOpen={() => open(entry)}
                      />
                    ))}
                  </div>
                )}
              </section>
            ))}
            {groups.length === 0 && (
              <p className="pt-20 text-center text-[0.8125rem] text-neutral-500">
                {q ? `No results for “${query.trim()}”` : "Nothing here yet"}
              </p>
            )}
          </div>
        )}

        {/* macOS-style HUD confirmation for Copy Link; the live region stays mounted so it's announced */}
        <div role="status" className="pointer-events-none absolute inset-x-0 bottom-6 flex justify-center">
          {hud && (
            <span className="material-popover rounded-xl px-4 py-2 text-[0.8125rem] font-medium text-foreground">{hud}</span>
          )}
        </div>
      </div>
    </div>
  )
}

// A project folder or a case-study file. Folder.png is a 144×188 Dock export (icon in the top square); the file icons
// are square; screenshots get Finder's white-framed thumbnail
function EntryIcon({ entry, size }: { entry: Entry; size: "icon" | "row" | "strip" }) {
  if (entry.thumb) {
    const box = { icon: "h-[50px] w-[72px] border-[3px]", row: "h-3 w-4 border", strip: "h-[38px] w-[54px] border-2" }[size]
    return (
      <span className={cn("relative shrink-0 border-white shadow-[0_1px_3px_rgb(0_0_0/0.3)]", box)}>
        <Image src={entry.icon} alt="" fill sizes="72px" className="object-cover object-top" />
      </span>
    )
  }
  return (
    <span className={cn("relative shrink-0", { icon: "size-16", row: "size-4", strip: "size-11" }[size])}>
      <Image
        src={entry.icon}
        alt=""
        fill
        sizes="64px"
        className={entry.icon === FOLDER_ICON ? "object-cover object-top" : "object-contain"}
      />
    </span>
  )
}

function FileItem({
  entry,
  selected,
  onSelect,
  onOpen,
}: {
  entry: Entry
  selected: boolean
  onSelect: () => void
  onOpen: () => void
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      onDoubleClick={onOpen}
      onKeyDown={(event) => event.key === "Enter" && onOpen()}
      className="group flex flex-col items-center gap-1.5 rounded-md p-1 outline-none"
    >
      <span
        className={cn(
          "flex h-[76px] w-[96px] items-center justify-center rounded-lg",
          selected && "bg-black/[0.08] dark:bg-white/[0.12]"
        )}
      >
        <EntryIcon entry={entry} size="icon" />
      </span>
      <span
        className={cn(
          "line-clamp-2 max-w-[108px] rounded-[4px] px-1 text-center text-[0.8125rem] leading-[1.25] wrap-break-word",
          selected ? "bg-selection text-white" : "group-focus-visible:ring-2 group-focus-visible:ring-primary/60"
        )}
      >
        {entry.name}
      </span>
    </button>
  )
}

const LIST_COLUMNS = "grid grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_110px] gap-3"

// Finder list view: striped rows, blue selection, Name + Comments + Kind columns
function ListRow({
  entry,
  selected,
  onSelect,
  onOpen,
}: {
  entry: Entry
  selected: boolean
  onSelect: () => void
  onOpen: () => void
}) {
  const muted = selected ? "text-white/85" : "text-neutral-500 dark:text-neutral-400"
  return (
    <button
      type="button"
      onClick={onSelect}
      onDoubleClick={onOpen}
      onKeyDown={(event) => event.key === "Enter" && onOpen()}
      className={cn(
        LIST_COLUMNS,
        "h-7 w-full items-center rounded-md px-3 text-left text-[0.8125rem] outline-none even:bg-black/[0.03] focus-visible:ring-2 focus-visible:ring-primary/60 dark:even:bg-white/[0.04]",
        selected && "bg-selection! text-white"
      )}
    >
      <span className="flex min-w-0 items-center gap-2">
        <EntryIcon entry={entry} size="row" />
        <span className="truncate">{entry.name}</span>
      </span>
      <span className={cn("truncate", muted)}>{entry.comment ?? ""}</span>
      <span className={cn("truncate", muted)}>{entry.kind}</span>
    </button>
  )
}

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

function SidebarGroup({
  title,
  places,
  current,
  onPick,
}: {
  title?: string
  places: Place[]
  current: string
  onPick: (id: string) => void
}) {
  return (
    <div className="mb-3">
      {title && <p className="px-2 pt-1 pb-1 text-[0.6875rem] font-semibold text-neutral-500 dark:text-neutral-400">{title}</p>}
      {places.map((p) => (
        <button
          key={p.id}
          type="button"
          onClick={() => onPick(p.id)}
          aria-current={current === p.id}
          title={p.hint}
          className={cn(
            "flex h-7 w-full items-center gap-2 rounded-lg px-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
            current === p.id && "bg-black/[0.07] font-medium dark:bg-white/[0.12]"
          )}
        >
          {p.icon ? (
            <p.icon
              className={cn(
                "size-4 shrink-0",
                p.muted ? "text-neutral-500 dark:text-[#B7B7BC]" : "text-tint"
              )}
              strokeWidth={1.75}
            />
          ) : (
            <span aria-hidden className={cn("mx-0.5 size-3 shrink-0 rounded-full", p.dot)} />
          )}
          <span className="truncate">{p.label}</span>
          {p.hint && <span className="sr-only">, {p.hint}</span>}
        </button>
      ))}
    </div>
  )
}

// macOS menu look: frosted popover, 24px rows, blue highlight, opening from the button that triggered it
const ROW =
  "flex h-6 cursor-default items-center gap-2 rounded-[5px] px-2 outline-none select-none data-[disabled]:opacity-40 data-[highlighted]:bg-selection data-[highlighted]:text-white"
const LABEL = "px-2 pt-1 pb-0.5 text-[0.6875rem] font-semibold text-neutral-500 dark:text-neutral-400"

function ToolbarMenu({
  label,
  icon: Icon,
  trailing: Trailing,
  children,
}: {
  label: string
  icon: LucideIcon
  trailing?: LucideIcon
  children: React.ReactNode
}) {
  return (
    <Menu.Root>
      <Menu.Trigger aria-label={label} className={CAPSULE_BUTTON}>
        <Icon className="size-[17px]" strokeWidth={1.75} />
        {Trailing && <Trailing className="size-3" strokeWidth={2} />}
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner side="bottom" align="end" sideOffset={6} className="z-50 outline-none">
          <Menu.Popup className="material-popover min-w-[168px] origin-[var(--transform-origin)] rounded-[10px] p-1 text-[0.8125rem] text-foreground outline-none transition-[opacity,scale] duration-150 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0">
            {children}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}

function RadioRow({ value, children }: { value: string; children: React.ReactNode }) {
  return (
    <Menu.RadioItem value={value} closeOnClick className={cn(ROW, "relative pl-6")}>
      <Menu.RadioItemIndicator className="absolute left-1.5 flex">
        <Check className="size-3.5" strokeWidth={2.5} />
      </Menu.RadioItemIndicator>
      {children}
    </Menu.RadioItem>
  )
}

// The iOS/iPadOS Files app (components/ios/files-app.tsx) shows the same projects and places
export {
  FAVOURITES,
  Finder,
  GO_PLACES,
  groupItems,
  GROUPINGS,
  ITEMS,
  placeLabel,
  TAGS,
  TOP,
  type Grouping,
  type Item,
  type Place,
  type View,
}

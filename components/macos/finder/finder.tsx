"use client"

import * as React from "react"

import type { FinderState } from "@/components/macos/use-finder"
import { openLink } from "@/lib/apps"
import { filesOf, folderId, folderLabel, folderOf, folderProject, groupOf, type Doc } from "@/lib/case-studies"
import { cn } from "@/lib/utils"

import { fileEntry, itemEntry, type Entry } from "./entries"
import { GalleryView } from "./gallery-view"
import { IconItem } from "./icon-item"
import { groupItems, ITEMS, type Group } from "./items"
import { LIST_COLUMNS, ListRow } from "./list-row"
import { PLACES, TOP } from "./places"
import { Sidebar } from "./sidebar"
import { Toolbar } from "./toolbar"

// State comes from this window's entry in Desktop (use-finder.ts), shared with the menu bar
function Finder({
  state,
  onOpenFile,
  onOpenApp,
}: {
  state: FinderState
  onOpenFile: (doc: Doc) => void
  onOpenApp: (app: string) => void
}) {
  const { placeId, selected, view, grouping, query, go, select: setSelected } = state
  const [hud, setHud] = React.useState<string | null>(null)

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
      : place.entries
        ? [{ key: "files", title: null, entries: place.entries.filter((e) => !q || e.name.toLowerCase().includes(q)) }]
        : groupItems(items, grouping).map((g) => ({ ...g, entries: g.items.map(itemEntry) }))
  ).filter((g) => g.entries.length > 0)
  const entries = groups.flatMap((g) => g.entries)
  const selectedEntry = entries.find((e) => e.name === selected) ?? null
  // Share hands out the project when you're inside its folder (or its group's), else the selected project
  const top = study && (groupOf(study.slug) ?? study)
  const selectedItem = top ? (ITEMS.find((i) => i.slug === top.slug) ?? null) : (selectedEntry?.item ?? null)
  // Finder only opens after hydration, so `location` is always there. The origin follows the domain at launch
  const shareUrl = selectedItem?.href ?? location.origin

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
    } else if (entry.app) {
      onOpenApp(entry.app)
    } else if (entry.href) {
      openLink(entry.href)
    } else if (entry.item) {
      go(folderId(entry.item.slug))
    }
  }

  return (
    <div className="flex h-full">
      <Sidebar current={placeId} onPick={go} />

      <div className="relative min-w-0 flex-1 bg-white dark:bg-[#262626]">
        <Toolbar
          state={state}
          title={folderLabel(placeId) ?? place.label}
          selectedItem={selectedItem}
          selectedEntry={selectedEntry}
          shareUrl={shareUrl}
          onCopyLink={copyLink}
          onOpen={open}
        />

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
                      <IconItem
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

export { Finder }

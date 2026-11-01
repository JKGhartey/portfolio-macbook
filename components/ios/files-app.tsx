"use client"

import * as React from "react"
import Image from "next/image"
import { ArrowUpRight } from "lucide-react"

import { Browser } from "@/components/case-study/browser"
import { ImagePager } from "@/components/case-study/image-pager"
import { ImageViewer } from "@/components/case-study/image-viewer"
import { ReadMe } from "@/components/case-study/read-me"
import { Team } from "@/components/case-study/team"
import { List, ListRow, Navigation, Screen } from "@/components/ios/nav"
import { FAVOURITES, groupItems, ITEMS, TAGS, TOP, type Item, type Place } from "@/components/macos/finder"
import {
  caseStudy,
  entryOf,
  docKey,
  docTitle,
  filesOf,
  folderId,
  folderLabel,
  folderOf,
  folderProject,
  groupOf,
  project,
  type CaseFile,
  type Doc,
} from "@/lib/case-studies"
import { cn } from "@/lib/utils"

// Finder's places that hold projects; Resume and the Mac's Locations have nothing to list here
const SECTIONS: { header?: string; places: Place[] }[] = [
  { places: TOP },
  { header: "Favourites", places: FAVOURITES.filter((p) => p.filter) },
  { header: "Tags", places: TAGS },
]
const PLACES = SECTIONS.flatMap((s) => s.places)
const itemsIn = (place: Place) => ITEMS.filter(place.filter ?? (() => false))

// The back button already names the case study, so files are titled by their own name, as in Files
const FILE_TITLES: Partial<Record<Doc["kind"], string>> = { readme: "Read Me", team: "Team" }

const FILE_ICONS: Record<Exclude<CaseFile["kind"], "image" | "folder">, string> = {
  readme: "/icons/Document.png",
  contact: "/icons/Contact Card.png",
  web: "/icons/Web Link.png",
}

// Projects, as the iOS Files app: Browse lists the places, a place lists its projects. Every project is a folder: a
// case study holds Read Me, Screenshots/, Team/ and its site, whose files open full screen; a side project its site.
// Each level pushes over the last (nested Navigations). iPad shows Browse as a sidebar beside the place, as icons
function FilesApp({ split, initial }: { split: boolean; initial?: Doc }) {
  // On iPad a place is always showing, like iPadOS Files; on iPhone Browse is the start. Opened on a case study's file
  // (the name card's "See my best work"), it starts in Case Studies with the file's folders pushed, so back walks out
  const [placeId, setPlaceId] = React.useState<string | null>(initial ? "case" : split ? "recents" : null)
  // Open project folders, outermost first ("case:renmo", then "case:renmo/team"), and the file open on top
  const [folders, setFolders] = React.useState<string[]>(() => {
    if (!initial) {
      return []
    }
    const group = groupOf(initial.slug)
    return [...(group ? [folderId(group.slug)] : []), folderId(initial.slug)]
  })
  const [doc, setDoc] = React.useState<Doc | null>(initial ?? null)
  const place = PLACES.find((p) => p.id === placeId) ?? null

  function pick(id: string) {
    setPlaceId(id)
    setFolders([])
    setDoc(null)
  }

  function openFolder(id: string) {
    setFolders((f) => [...f, id])
    setDoc(null)
  }

  const browse = (
    <Screen title="Browse">
      {SECTIONS.map((section, i) => (
        <List key={i} header={section.header}>
          {section.places.map((p) => (
            <ListRow
              key={p.id}
              label={p.label}
              detail={itemsIn(p).length}
              selected={split && p.id === placeId}
              onSelect={() => pick(p.id)}
              leading={
                p.icon ? (
                  <p.icon aria-hidden className={cn("size-[22px] shrink-0", split && p.id === placeId ? "text-white" : "text-tint")} strokeWidth={1.75} />
                ) : (
                  <span aria-hidden className={cn("mx-[3px] size-4 shrink-0 rounded-full", p.dot)} />
                )
              }
            />
          ))}
        </List>
      ))}
    </Screen>
  )

  const placeScreen = place && (
    <Screen title={place.label} back={split ? undefined : "Browse"} onBack={() => setPlaceId(null)}>
      {groupItems(itemsIn(place), "kind").map((group) =>
        split ? (
          <section key={group.key} className="mb-8">
            <h2 className="mb-3 px-1 text-[1.25rem] font-bold">{group.title}</h2>
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(120px,1fr))] gap-y-6">
              {group.items.map((item) => (
                <li key={item.name}>
                  <FileTile item={item} onOpen={() => openFolder(folderId(item.slug))} />
                </li>
              ))}
            </ul>
          </section>
        ) : (
          <List key={group.key} header={group.title ?? undefined}>
            {group.items.map((item) => (
              <ListRow
                key={item.name}
                label={item.name}
                onSelect={() => openFolder(folderId(item.slug))}
                leading={<Folder className="size-10" />}
              />
            ))}
          </List>
        )
      )}
    </Screen>
  )

  // One screen per open folder; back pops it
  const folderScreens = folders.map((id, i) => {
    const { slug, sub } = folderOf(id)!
    const study = folderProject(slug)!
    return (
      <Screen
        key={id}
        title={folderLabel(id)!}
        back={i === 0 ? place?.label : folderLabel(folders[i - 1])!}
        onBack={() => setFolders((f) => f.slice(0, i))}
      >
        <List>
          {filesOf(study, sub).map((file) =>
            file.kind === "folder" ? (
              <ListRow key={file.name} label={file.name} onSelect={() => openFolder(file.folder)} leading={<Folder className="size-10" />} />
            ) : file.kind === "web" ? (
              <ListRow
                key={file.name}
                label={file.name}
                href={project(file.doc.slug)!.site.url}
                trailing={ArrowUpRight}
                leading={<FileIcon file={file} />}
              />
            ) : (
              <ListRow key={file.name} label={file.name} onSelect={() => setDoc(file.doc)} leading={<FileIcon file={file} />} />
            )
          )}
        </List>
      </Screen>
    )
  })

  const study = doc && entryOf(doc.slug)!
  const fileScreen = study && doc && (
    <Screen fill title={FILE_TITLES[doc.kind] ?? docTitle(doc)} back={folderLabel(folders.at(-1)!)!} onBack={() => setDoc(null)}>
      <FileView doc={doc} split={split} onDoc={setDoc} />
    </Screen>
  )

  // Nest from the top down: each level is the list under the one pushed over it
  const levels = [placeScreen, ...folderScreens, fileScreen]
  const keys = [placeId, ...folders, doc && docKey(doc)]
  let detail: React.ReactNode = null
  for (let i = levels.length - 1; i >= 0; i--) {
    if (levels[i]) {
      detail = i === levels.length - 1 ? levels[i] : (
        <Navigation split={false} list={levels[i]} detail={detail} detailKey={keys[i + 1] ?? null} />
      )
    }
  }

  return <Navigation split={split} list={browse} detail={detail} detailKey={placeId} />
}

function FileView({ doc, split, onDoc }: { doc: Doc; split: boolean; onDoc: (doc: Doc) => void }) {
  const study = entryOf(doc.slug)!
  switch (doc.kind) {
    case "readme":
      return <ReadMe study={study} compact={!split} />
    case "team":
      return <Team study={caseStudy(doc.slug)!} member={doc.member} />
    case "images":
      return split ? (
        <ImageViewer study={study} index={doc.image ?? 0} active onIndex={(image) => onDoc({ ...doc, image })} />
      ) : (
        <ImagePager study={study} index={doc.image ?? 0} onIndex={(image) => onDoc({ ...doc, image })} />
      )
    case "web":
      return <Browser project={project(doc.slug)!} />
  }
}

// iPadOS Files icon view: the folder, its name, and its tags in grey underneath
function FileTile({ item, onOpen }: { item: Item; onOpen: () => void }) {
  const className =
    "flex w-full flex-col items-center gap-1 rounded-xl px-1 py-2 text-center outline-none focus-visible:ring-2 focus-visible:ring-tint active:bg-black/5 dark:active:bg-white/10"
  return (
    <button type="button" onClick={onOpen} className={className}>
      <Folder className="mb-1 size-20" />
      <span className="line-clamp-2 text-[0.9375rem] leading-tight">{item.name}</span>
      <span className="line-clamp-1 text-[0.8125rem] text-neutral-500 dark:text-neutral-400">{item.tags.join(", ")}</span>
    </button>
  )
}

function Folder({ className }: { className: string }) {
  return (
    <span className={cn("relative shrink-0", className)}>
      <Image src="/icons/Folder.png" alt="" fill sizes="80px" draggable={false} className="object-cover object-top" />
    </span>
  )
}

// A case-study file's icon in a folder list; screenshots show as framed thumbnails, like Files
function FileIcon({ file }: { file: Exclude<CaseFile, { kind: "folder" }> }) {
  if (file.thumb) {
    return (
      <span className="relative h-[30px] w-10 shrink-0 border-2 border-white shadow-[0_1px_3px_rgb(0_0_0/0.3)]">
        <Image src={file.thumb} alt="" fill sizes="40px" className="object-cover object-top" />
      </span>
    )
  }
  return (
    <span className="relative size-10 shrink-0">
      <Image src={FILE_ICONS[file.kind as keyof typeof FILE_ICONS]} alt="" fill sizes="40px" className="object-contain" />
    </span>
  )
}

export { FilesApp }

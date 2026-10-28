import type { CaseFile } from "@/lib/case-studies"

import { SECTIONS, type Item } from "./items"

const FOLDER_ICON = "/icons/Folder.png"
const FILE_ICONS: Record<CaseFile["kind"], { icon: string; kind: string }> = {
  readme: { icon: "/icons/Document.png", kind: "Document" },
  folder: { icon: FOLDER_ICON, kind: "Folder" },
  contact: { icon: "/icons/Contact Card.png", kind: "Contact Card" },
  image: { icon: "", kind: "PNG image" },
  web: { icon: "/icons/Web Link.png", kind: "Web Link" },
}

// One thing shown in the window: a project (in a place), a file (inside a case-study folder) or an app's document
// (the Resume place's documents), which opens that app's window, or a web link (LinkedIn, GitHub), which opens a
// browser tab: those sites can't be framed in the Mac's own browser
type Entry = {
  name: string
  icon: string
  thumb?: boolean // a screenshot, drawn as a framed thumbnail
  kind: string // List view's Kind column
  comment?: string
  item?: Item
  file?: CaseFile
  app?: string
  href?: string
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

export { fileEntry, FOLDER_ICON, itemEntry, type Entry }

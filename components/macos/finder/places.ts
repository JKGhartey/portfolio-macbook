import type * as React from "react"
import { Briefcase, Clock, FileText, FolderOpen, Laptop, Trash2 } from "lucide-react"

import { RESUME_DOCS } from "@/components/apps/resume-docs"
import { AppsGlyph } from "@/components/macos/spotlight/glyphs"
import { TOOLS } from "@/lib/apps"
import { folderLabel } from "@/lib/case-studies"
import { PROFILE } from "@/lib/profile"

import { AllTagsIcon } from "./all-tags-icon"
import type { Entry } from "./entries"
import { TAG_COLORS, tagsOf, type Item } from "./items"

type SidebarIcon = React.ComponentType<{ className?: string; strokeWidth?: number }>

type Place = {
  id: string
  label: string
  hint?: string
  icon?: SidebarIcon
  muted?: boolean // grey icon, as Finder draws Locations (Favourites are accent blue)
  dot?: string
  filter?: (item: Item) => boolean
  entries?: Entry[] // a place that holds files, not projects
}

const TOP: Place[] = [{ id: "recents", label: "Recents", icon: Clock, filter: () => true }]
const FAVOURITES: Place[] = [
  { id: "case", label: "Case Studies", icon: Briefcase, filter: (i) => i.kind === "case" },
  { id: "side", label: "Side Projects", icon: FolderOpen, filter: (i) => i.kind === "side" },
  {
    id: "resume",
    label: "Resume",
    icon: FileText,
    entries: [
      { name: "Resume.pdf", icon: "/icons/Preview.png", kind: "PDF document", app: "resume" },
      ...RESUME_DOCS.map((d) => ({ name: d.name, icon: "/icons/Document.png", kind: "Document", app: d.id })),
      ...PROFILE.links.map((l) => ({
        name: l.label,
        icon: "/icons/Web Link.png",
        kind: "Web Link",
        comment: l.url.replace(/^https:\/\//, ""),
        href: l.url,
      })),
    ],
  },
  {
    id: "applications",
    label: "Applications",
    icon: AppsGlyph,
    // Only Cursor opens; the other tools are there to be seen
    entries: TOOLS.map((app) => ({ name: app.title, icon: app.image!, kind: "Application", app: app.tool ? undefined : app.id })),
  },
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

export { FAVOURITES, GO_PLACES, LOCATIONS, PLACES, placeLabel, TAGS, TOP, type Place }

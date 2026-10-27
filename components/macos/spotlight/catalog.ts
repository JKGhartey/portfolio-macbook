import { apps } from "@/lib/apps"

import { AppsGlyph, FolderGlyph, LayersGlyph, PagesGlyph } from "./glyphs"

// macOS Tahoe's Spotlight: a glass capsule, with its four scopes (⌘1–⌘4) listed below until you type
const SCOPES = [
  { id: "apps", label: "Applications", icon: AppsGlyph },
  { id: "files", label: "Files", icon: FolderGlyph },
  { id: "actions", label: "Actions", icon: LayersGlyph },
  { id: "clipboard", label: "Clipboard", icon: PagesGlyph },
]

// App Store categories, in the order the Applications chips show them
const CATEGORIES: Record<string, string[]> = {
  "Developer Tools": ["terminal", "cursor", "postman"],
  Utilities: ["projects", "about", "settings", "links", "chrome", "dia", "aside", "iphone-mirroring"],
  Social: ["contact", "messages", "discord"],
  "Productivity & Finance": [
    "notes",
    "reminders",
    "calendar",
    "notion",
    "notion-calendar",
    "obsidian",
    "claude",
    "chatgpt",
    "assistant",
  ],
  "Graphics & Design": ["figma"],
  Entertainment: ["spotify"],
}

// The Applications view's suggestion row: where a visitor to this portfolio most likely wants to go
const SUGGESTED = ["projects", "about", "contact", "notes", "settings"]

// Resume and Trash sit after the Dock divider; they're a document and a folder, not applications
const APPLICATIONS = apps
  .filter((app) => !app.trailing)
  .sort((a, b) => a.title.localeCompare(b.title))

// Tahoe marks the highlighted row with a soft grey pill, not the accent colour
const HIGHLIGHT = "bg-black/[0.06] dark:bg-white/[0.08]"

const GLASS =
  "bg-white/80 backdrop-blur-2xl backdrop-saturate-150 shadow-2xl ring-1 ring-black/5 dark:bg-black/80 dark:ring-white/10"

export { APPLICATIONS, CATEGORIES, GLASS, HIGHLIGHT, SCOPES, SUGGESTED }

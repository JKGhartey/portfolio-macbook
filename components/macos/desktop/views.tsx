import * as React from "react"

import { About } from "@/components/apps/about"
import { AskMe } from "@/components/apps/ask-me"
import { Calendar } from "@/components/apps/calendar/calendar"
import { Contact } from "@/components/apps/contact"
import { Contacts } from "@/components/apps/contacts"
import { Cursor } from "@/components/apps/cursor/cursor"
import { IphoneMirroring } from "@/components/apps/iphone-mirroring/iphone-mirroring"
import { Notes } from "@/components/apps/notes"
import { Resume } from "@/components/apps/resume"
import { RESUME_DOCS } from "@/components/apps/resume-docs"
import { Terminal } from "@/components/apps/terminal"
import { placeLabel } from "@/components/macos/finder"
import type { FinderData } from "@/components/macos/use-finder"
import type { WindowState } from "@/components/macos/window"
import { START_PAGE } from "@/lib/browser-tabs"
import { docTitle, entryOf, project, type Doc } from "@/lib/case-studies"
import type { Frame } from "@/lib/window-session"

const FINDER = "projects"
const PAGES = "pages" // case studies' Read Mes open in Pages; their other files in Projects
const SETTINGS = "settings" // one window only, like System Settings: the Dock never opens a second
// Apps whose one window shows a single view, titled the way macOS would title it
const VIEWS: Record<string, { title: string; icon: string; width: number; height: number; chrome?: string; compact?: boolean; frameless?: boolean; view: React.ReactNode }> = {
  about: { title: "About Me", icon: "/icons/About.png", width: 560, height: 640, view: <About /> },
  contacts: { title: "Contacts", icon: "/icons/Contacts.png", width: 520, height: 560, view: <Contacts /> },
  resume: { title: "Resume.pdf", icon: "/icons/Preview.png", width: 760, height: 640, view: <Resume /> },
  contact: { title: "New Message", icon: "/icons/Mail.png", width: 620, height: 500, view: <Contact /> },
  notes: { title: "Notes", icon: "/icons/Notes.png", width: 860, height: 600, view: <Notes /> },
  terminal: { title: "jerome — -zsh — 80×24", icon: "/icons/Folder.png", width: 680, height: 440, chrome: "dark:bg-[#2f2f2f] dark:text-[#9c9c9d]", compact: true, view: <Terminal /> },
  // Cursor draws its own title bar
  cursor: { title: "portfolio-macbook — Cursor", icon: "/icons/Cursor.png", width: 1000, height: 640, compact: true, frameless: true, view: <Cursor titleBar /> },
  calendar: { title: "Calendar", icon: "/icons/Calendar.png", width: 980, height: 680, view: <Calendar /> },
  assistant: { title: "Ask Me", icon: "/icons/Siri.png", width: 520, height: 600, view: <AskMe /> },
  "iphone-mirroring": { title: "iPhone Mirroring", icon: "/icons/iPhone Mirroring.png", width: 420, height: 760, view: <IphoneMirroring /> },
  ...Object.fromEntries(
    RESUME_DOCS.map((d) => [d.id, { title: d.name, icon: "/icons/Document.png", width: 760, height: 640, view: d.view }])
  ),
}

// Opening size per kind of case-study file
const DOC_SIZE = {
  readme: { width: 920, height: 640 },
  team: { width: 640, height: 460 },
  images: { width: 900, height: 600 },
  web: { width: 1000, height: 640 },
}

type Win = {
  id: number
  app: string
  state: WindowState
  minimizedAt: number
  cascade: number
  finder: FinderData
  doc?: Doc // a case-study file's window (Read Me, Team, screenshots, site); unset for Projects and Settings windows
  frame?: Frame // where it was last dragged or resized to; unset until then
  restored?: boolean // brought back after a refresh, so it skips the grow-in from the Dock
}

// A saved window comes back only if its app and case study still exist (the site may have changed since it was saved)
const restorable = (w: Win) =>
  w.doc
    ? w.doc.kind === "web"
      ? (w.doc.tabs ?? [w.doc.slug]).every((slug) => slug === START_PAGE || project(slug))
      : !!entryOf(w.doc.slug)
    : w.app === FINDER || w.app === SETTINGS || !!VIEWS[w.app]

const titleOf = (w: Win) =>
  w.doc
    ? docTitle(w.doc)
    : w.app === SETTINGS
    ? "System Settings"
    : VIEWS[w.app]
    ? VIEWS[w.app].title
    : placeLabel(w.finder.nav.stack[w.finder.nav.index])

// The size a window opens at
const sizeOf = (w: Win) => ({
  width: w.app === SETTINGS ? 720 : w.doc ? DOC_SIZE[w.doc.kind].width : (VIEWS[w.app]?.width ?? 880),
  height: w.doc ? DOC_SIZE[w.doc.kind].height : (VIEWS[w.app]?.height ?? 520),
})

export { FINDER, PAGES, restorable, SETTINGS, sizeOf, titleOf, VIEWS, type Win }

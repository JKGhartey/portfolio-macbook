"use client"

import * as React from "react"
import dynamic from "next/dynamic"

import { About, AskMe, Calendar, Contact, Contacts, Cursor, Notes, Resume, Terminal } from "@/components/apps/lazy"
import { iosTitle } from "@/components/ios/app-icon"
import { CloseApp } from "@/components/ios/app-view"
import { Screen } from "@/components/ios/nav"
import { appById, type App } from "@/lib/apps"
import type { Doc } from "@/lib/case-studies"

// iOS's own apps load on first open, like the shared ones in components/apps/lazy.ts
const FilesApp = dynamic(() => import("@/components/ios/files-app").then((m) => m.FilesApp))
const LinksApp = dynamic(() => import("@/components/ios/links-app").then((m) => m.LinksApp))
const SettingsApp = dynamic(() => import("@/components/ios/settings-app").then((m) => m.SettingsApp))
const PreviewApp = dynamic(() => import("@/components/ios/preview-app").then((m) => m.PreviewApp))

// What an open app shows, on the iPhone's full screen and in an iPad window alike. `wide` gives Files and Settings
// their sidebar and Notes its full layout; `doc` opens Files or Preview on that file, `question` starts Ask Me with it.
// `resume` opens Preview on Resume.pdf; `place` opens Files on that place; `onPreview` (iPad) has Files hand its files
// to Preview
function AppContent({
  id,
  wide,
  doc,
  question,
  resume,
  place,
  onPreview,
}: {
  id: string
  wide: boolean
  doc?: Doc
  question?: string
  resume?: boolean
  place?: string
  onPreview?: (doc: Doc) => void
}) {
  const title = iosTitle(appById(id) as App)
  // Mail's compose sheet has a Cancel; elsewhere the home swipe is the way out
  const close = React.use(CloseApp)
  if (id === "projects") {
    return <FilesApp split={wide} initial={doc} place={place} onPreview={onPreview} />
  }
  if (id === "preview") {
    return <PreviewApp initial={resume ? "resume" : doc!} wide={wide} />
  }
  if (id === "settings") {
    return <SettingsApp split={wide} />
  }
  if (id === "links") {
    return <LinksApp />
  }
  if (id === "about" || id === "contacts") {
    return <Screen title={title}>{id === "about" ? <About /> : <Contacts />}</Screen>
  }
  return (
    <Screen title={id === "contact" ? "New Message" : title} onCancel={id === "contact" ? (close ?? undefined) : undefined} fill>
      {id === "resume" ? (
        <Resume />
      ) : id === "notes" ? (
        <Notes compact={!wide} />
      ) : id === "terminal" ? (
        <Terminal />
      ) : id === "cursor" ? (
        <Cursor />
      ) : id === "calendar" ? (
        <Calendar />
      ) : (
        // Clear of the home indicator, so Send isn't under the swipe bar
        <div className="h-full bg-white pb-[34px] dark:bg-[#1e1e1e]">
          {id === "assistant" ? <AskMe question={question} /> : <Contact />}
        </div>
      )}
    </Screen>
  )
}

export { AppContent }

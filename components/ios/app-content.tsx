"use client"

import * as React from "react"

import { About } from "@/components/apps/about"
import { AskMe } from "@/components/apps/ask-me"
import { Calendar } from "@/components/apps/calendar/calendar"
import { Contact } from "@/components/apps/contact"
import { Contacts } from "@/components/apps/contacts"
import { Cursor } from "@/components/apps/cursor/cursor"
import { Notes } from "@/components/apps/notes"
import { Resume } from "@/components/apps/resume"
import { Terminal } from "@/components/apps/terminal"
import { iosTitle } from "@/components/ios/app-icon"
import { CloseApp } from "@/components/ios/app-view"
import { FilesApp } from "@/components/ios/files-app"
import { LinksApp } from "@/components/ios/links-app"
import { Screen } from "@/components/ios/nav"
import { SettingsApp } from "@/components/ios/settings-app"
import { appById, type App } from "@/lib/apps"
import type { Doc } from "@/lib/case-studies"

// What an open app shows, on the iPhone's full screen and in an iPad window alike. `wide` gives Files and Settings
// their sidebar and Notes its full layout; `doc` opens Files on that file, `question` starts Ask Me with it
function AppContent({ id, wide, doc, question }: { id: string; wide: boolean; doc?: Doc; question?: string }) {
  const title = iosTitle(appById(id) as App)
  // Mail's compose sheet has a Cancel; elsewhere the home swipe is the way out
  const close = React.use(CloseApp)
  if (id === "projects") {
    return <FilesApp split={wide} initial={doc} />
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

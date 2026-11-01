import dynamic from "next/dynamic"

import { ReadMe } from "@/components/case-study/read-me"
import { DocWindow } from "@/components/macos/doc-window"
import { Finder } from "@/components/macos/finder"
import { SettingsApp } from "@/components/macos/settings"
import type { FinderState } from "@/components/macos/use-finder"
import { caseStudy, entryOf, type Doc } from "@/lib/case-studies"

import { BrowserTabs } from "./browser-tabs"
import { SETTINGS, titleOf, VIEWS, type Win } from "./views"

// A case study's screenshots and team load on first open. The Read Me stays eager: a new tab opens on one
const ImageViewer = dynamic(() => import("@/components/case-study/image-viewer").then((m) => m.ImageViewer))
const Team = dynamic(() => import("@/components/case-study/team").then((m) => m.Team))

// What a window shows: a case-study file, System Settings, an app's one view, or a Projects (Finder) window.
// `onDoc(null)` closes a case-study file's window (the browser's last tab)
function WindowContent({
  w,
  active,
  finder,
  onOpenFile,
  onOpenApp,
  onDoc,
}: {
  w: Win
  active: boolean
  finder: FinderState
  onOpenFile: (doc: Doc) => void
  onOpenApp: (app: string) => void
  onDoc: (doc: Doc | null) => void
}) {
  if (w.doc) {
    return (
      <DocWindow kind={w.doc.kind} title={titleOf(w)}>
        <DocView doc={w.doc} active={active} onDoc={onDoc} onOpenFile={onOpenFile} />
      </DocWindow>
    )
  }
  if (w.app === SETTINGS) {
    return <SettingsApp />
  }
  const view = VIEWS[w.app]
  if (view?.frameless) {
    return view.view
  }
  if (view) {
    return (
      <DocWindow icon={view.icon} title={titleOf(w)} className={view.chrome} compact={view.compact}>
        <div className="h-full overflow-y-auto">{view.view}</div>
      </DocWindow>
    )
  }
  return <Finder state={finder} onOpenFile={onOpenFile} onOpenApp={onOpenApp} />
}

function DocView({
  doc,
  active,
  onDoc,
  onOpenFile,
}: {
  doc: Doc
  active: boolean
  onDoc: (doc: Doc | null) => void
  onOpenFile: (doc: Doc) => void
}) {
  if (doc.kind === "web") {
    return <BrowserTabs doc={doc} active={active} onDoc={onDoc} onOpenFile={onOpenFile} />
  }
  const study = entryOf(doc.slug)!
  switch (doc.kind) {
    case "readme":
      return <ReadMe study={study} />
    case "team":
      return <Team study={caseStudy(doc.slug)!} member={doc.member} />
    case "images":
      return <ImageViewer study={study} index={doc.image ?? 0} active={active} onIndex={(image) => onDoc({ ...doc, image })} />
  }
}

export { WindowContent }

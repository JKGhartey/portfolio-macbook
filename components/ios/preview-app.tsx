"use client"

import * as React from "react"

import { Browser } from "@/components/case-study/browser"
import { ImagePager } from "@/components/case-study/image-pager"
import { ImageViewer } from "@/components/case-study/image-viewer"
import { ReadMe } from "@/components/case-study/read-me"
import { Team } from "@/components/case-study/team"
import { Resume } from "@/components/apps/lazy"
import { Screen } from "@/components/ios/nav"
import { caseStudy, docTitle, entryOf, project, type Doc } from "@/lib/case-studies"

// Files names a file by its own name (its back button already names the case study), as in iOS Files
const FILE_TITLES: Partial<Record<Doc["kind"], string>> = { readme: "Read Me", team: "Team" }
const fileTitle = (doc: Doc) => FILE_TITLES[doc.kind] ?? docTitle(doc)

// A file's contents, in iPhone Files (pushed over its folder) and in the iPad's Preview. `wide` gives the Read Me its
// contents sidebar and the screenshots the full viewer
function FileView({ doc, wide, onDoc }: { doc: Doc; wide: boolean; onDoc: (doc: Doc) => void }) {
  const study = entryOf(doc.slug)!
  switch (doc.kind) {
    case "readme":
      return <ReadMe study={study} compact={!wide} />
    case "team":
      return <Team study={caseStudy(doc.slug)!} member={doc.member} />
    case "images":
      return wide ? (
        <ImageViewer study={study} index={doc.image ?? 0} active onIndex={(image) => onDoc({ ...doc, image })} />
      ) : (
        <ImagePager study={study} index={doc.image ?? 0} onIndex={(image) => onDoc({ ...doc, image })} />
      )
    case "web":
      return <Browser project={project(doc.slug)!} />
  }
}

// The iPad's Preview: Files hands it a file, as iPadOS 26 does, and it opens in a window of its own; Resume.pdf opens
// here too. Opening another file reopens the window on it (a new `rev`, use-ipad-windows.ts), so this only follows
// paging through screenshots
function PreviewApp({ initial, wide }: { initial: Doc | "resume"; wide: boolean }) {
  const [doc, setDoc] = React.useState(initial)
  if (doc === "resume") {
    return (
      <Screen fill title="Resume.pdf">
        <Resume />
      </Screen>
    )
  }
  return (
    <Screen fill title={fileTitle(doc)}>
      <FileView doc={doc} wide={wide} onDoc={setDoc} />
    </Screen>
  )
}

export { FileView, fileTitle, PreviewApp }

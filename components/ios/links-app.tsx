"use client"

import * as React from "react"

import { Browser } from "@/components/case-study/browser"
import { ReadMe } from "@/components/case-study/read-me"
import { StartPage } from "@/components/case-study/start-page"
import { Navigation, Screen } from "@/components/ios/nav"
import { caseStudy, project } from "@/lib/case-studies"

type Open = { kind: "site" | "story"; slug: string }

// Links on the phone: the Start Page, with a site or its story pushed over it and Back to return
function LinksApp() {
  const [open, setOpen] = React.useState<Open | null>(null)

  const start = (
    <Screen title="Start Page">
      <StartPage compact onSite={(slug) => setOpen({ kind: "site", slug })} onStory={(slug) => setOpen({ kind: "story", slug })} />
    </Screen>
  )
  const detail = open && (
    <Screen fill title={open.kind === "site" ? project(open.slug)!.site.label : caseStudy(open.slug)!.name} back="Start Page" onBack={() => setOpen(null)}>
      {open.kind === "site" ? <Browser project={project(open.slug)!} /> : <ReadMe study={caseStudy(open.slug)!} compact />}
    </Screen>
  )
  return <Navigation split={false} list={start} detail={detail} detailKey={open && `${open.kind}:${open.slug}`} />
}

export { LinksApp }

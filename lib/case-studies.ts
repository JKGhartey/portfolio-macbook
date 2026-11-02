// The case studies in Projects: each is a folder holding Read Me, a Screenshots and a Team subfolder, and a site
// link. Files open in their own windows. Prose lives in content/case-studies/<slug>.md; this is the structured part.
// Copied from ~/Projects/portfolio-3 (constants/work.ts).
// Side projects are folders too: their site link, plus a short Read Me (content/projects/<slug>.md) and Screenshots
// when they have them. A group (Renmo) is a folder of case studies

type Slug = "papermap" | "renmo-flow" | "renmo-client" | "renmo-super-admin" | "balliq"
type TeamMember = { initials: string; name: string; role: string; me?: true }
type Screenshot = { file: string; src: string } // file: the name shown in Projects
// embeddable: false when the site forbids framing (CSP frame-ancestors / X-Frame-Options) or is down, checked 2026-10-26.
// screenshot stands in for a site that can't be framed. title: the site's own <title>, for its Safari tab; a framed
// cross-origin page can't be read, so it's copied here (2026-10-28). null when the site was down: the host stands in
type Site = { url: string; label: string; title: string; embeddable: boolean; screenshot?: string }
type CaseStudy = {
  slug: Slug
  name: string
  title: string
  tags: string[]
  comment: string // List view's Comments column
  summary: { text: string; outcomes: [string, string, string] }
  role: string
  timeline: string
  team: TeamMember[]
  screenshots: Screenshot[]
  site?: Site // internal tools have none
}
type SideProject = {
  slug: string
  name: string
  tags: string[]
  site?: Site // none while the site is offline
  comment?: string // List view's Comments column
  readme?: true // has a write-up in content/projects/<slug>.md (components/case-study/content.ts)
  screenshots?: Screenshot[]
}
type Group = { slug: string; name: string; tags: string[]; comment: string; studies: Slug[] }
type DocKind = "readme" | "team" | "images" | "web"
// image: index into screenshots; member: index into team (the person highlighted); tabs: a browser window's open
// sites, `slug` being the front tab. A web doc's slug may be a side project's
type Doc = { kind: DocKind; slug: string; image?: number; member?: number; tabs?: string[] }
type Sub = "screenshots" | "team"
// A file opens `doc` in a window; a subfolder opens `folder` (a Projects place id) in place
type CaseFile =
  | { name: string; kind: "readme" | "image" | "contact" | "web"; doc: Doc; thumb?: string }
  | { name: string; kind: "folder"; folder: string }

const me = (role: string): TeamMember => ({ initials: "JG", name: "Jerome Ghartey", role, me: true })

// From public/case-studies/<dir>/. Shown name drops the "<dir>-" prefix the source files carry
const shots = (dir: string, files: string[]): Screenshot[] =>
  files.map((f) => ({ file: f.replace(`${dir}-`, ""), src: `/case-studies/${dir}/${f}` }))

const site = (url: string, title: string | null, embeddable: boolean, screenshot?: string): Site => ({
  url,
  label: new URL(url).host,
  title: title ?? new URL(url).host,
  embeddable,
  screenshot,
})

// Same people on both Renmo products, for now
const RENMO_TEAM: TeamMember[] = [
  me("Tech Lead (Frontend & BPM)"),
  { initials: "AO", name: "Afees Oduola", role: "Project Manager" },
  { initials: "JO", name: "Joshua Odame", role: "Frontend Developer" },
  { initials: "GO", name: "Gideon Osei-Tutu", role: "Tech Lead & Lead Backend Developer" },
  { initials: "AM", name: "Adeyemi Meschack", role: "Product Designer" },
]

const CASE_STUDIES: CaseStudy[] = [
  {
    slug: "papermap",
    name: "Papermap",
    title: "Building the frontend for an AI-powered data platform for small teams",
    tags: ["B2B SaaS", "Data/AI"],
    comment: "Frontend for an AI data platform · contract, 2025–now",
    summary: {
      text: "Papermap helps small businesses without data teams connect Excel, Shopify and Stripe, then get AI insights. I built the chat onboarding, the component library, the app shell and the workflow builder's UI.",
      outcomes: [
        "Onboarding completion up about 50% (team estimate)",
        "Chart engagement up about 40% (team estimate)",
        "Automations in plain language",
      ],
    },
    role: "Frontend Engineer (Contract)",
    timeline: "Jan 2025 to Present",
    team: [
      me("Frontend Engineer"),
      { initials: "SN", name: "Simeon Nortey", role: "Sr. Frontend Engineer" },
      { initials: "BQ", name: "Benedict Quartey", role: "AI Scientist" },
      { initials: "JL", name: "Jeremiah Longmantey", role: "Frontend Engineer" },
      { initials: "PO", name: "Paa Kwesi Oppong", role: "Sr. Backend Engineer" },
      { initials: "BI", name: "Benjamin Ikeh", role: "Sr. Full Stack Engineer" },
      { initials: "JN", name: "Joshua Nun", role: "Q/A & Devops" },
      { initials: "KY", name: "Kwabena Obeng Yeboah", role: "Backend Engineer" },
    ],
    screenshots: shots("papermap", [
      "papermap-cover.png",
      "papermap-landing.png",
      "dashboard-light.png",
      "dashboard-dark.png",
      "workspaces.png",
      "automations.png",
      "workflows.png",
      "workflow-canvas.png",
      "workflow-canvas-dark.png",
      "onboarding-chat.png",
      "core-components.png",
      "landing-pricing.png",
      "landing-data-sources.png",
      "landing-case-studies.png",
      "landing-private-equity.png",
      "landing-terminal.png",
    ]),
    site: site("https://papermap.ai", "Papermap — AI Analytics Platform for Growing Businesses", false, "/case-studies/papermap/papermap-landing.png"),
  },
  {
    slug: "renmo-flow",
    name: "Renmo, end to end",
    title: "One loan application, three apps, four people",
    tags: ["FinTech", "Web App"],
    // The guided tour's Renmo stop (lib/tour.ts)
    comment: "One application across three apps · full-time, 2025–now",
    summary: {
      text: "A Renmo application passes through a client, an admin and a verification officer in three separate apps before it's approved. As frontend Tech Lead I owned how it hands off between them, then had an AI agent play every role to test it.",
      outcomes: ["One flow across three apps and four roles", "Handoff bugs found by an agent playing each role", "User manual written from the finished run"],
    },
    role: "Tech Lead (Frontend & BPM)",
    timeline: "Mar 2025 to Present, Tech Lead since Jul 2025",
    team: RENMO_TEAM,
    // One application (#214) followed through all three apps
    screenshots: shots("renmo", [
      "flow-client-application.png",
      "flow-admin-review.png",
      "flow-route-planner.png",
      "flow-officer-today.png",
      "flow-officer-visits.png",
      "flow-verification-live.png",
    ]),
  },
  {
    slug: "renmo-client",
    name: "Renmo Client",
    title: "Building the client web app for a pay-monthly fintech platform, live for 2,000+ users",
    tags: ["FinTech", "Web App"],
    comment: "Client web app for a fintech platform · 2025–now",
    summary: {
      text: "Renmo Homes lets people in Ghana pay monthly for rent, personal items and cars instead of in lump sums. As frontend Tech Lead I built the client web app: listings, pre-qualification, verification, payments and the dashboard.",
      outcomes: ["Live for 2,000+ users across Ghana", "Three pre-qualification and verification flows", "Mixpanel on every key funnel step"],
    },
    role: "Tech Lead (Frontend & BPM)",
    timeline: "Mar 2025 to Present, Tech Lead since Jul 2025",
    team: RENMO_TEAM,
    screenshots: shots("renmo", [
      "client-dashboard.png",
      "client-payment-history.png",
      "client-payments.png",
      "client-car-financing.png",
      "client-rewards.png",
      "client-support.png",
      "client-income-rejection.png",
      "personal-items-onboarding.png",
    ]),
    // renmohomes.com redirects here via plain http, which an https page can't frame
    site: site("https://www.renmo.homes", "Renmo", true, "/case-studies/renmo/client-dashboard.png"),
  },
  {
    slug: "renmo-super-admin",
    name: "Renmo Super Admin",
    title: "Tech-leading the frontend for a fintech's internal operations platform, across five departments",
    tags: ["FinTech", "Internal Tools"],
    comment: "Internal ops platform for five departments · 2025–now",
    summary: {
      text: "The other side of Renmo: the internal platform its five departments, from Finance to Debt Recovery, work in every day. As frontend Tech Lead I built it, including the one role config that decides what each department sees.",
      outcomes: ["270+ page and component files, no rewrites", "One role config drives every sidebar and route guard", "Operations dashboard rebuilt off Power BI"],
    },
    role: "Tech Lead (Frontend & BPM)",
    timeline: "Mar 2025 to Present, Tech Lead since Jul 2025",
    team: RENMO_TEAM,
    screenshots: shots("renmo", [
      "operations-dashboard.png",
      "marketing-dashboard.png",
      "recovery-os.png",
      "recovery-route-planner.png",
      "three-months-left.png",
      "tier-breakdown.png",
      "first-time-payment.png",
    ]),
  },
  {
    slug: "balliq",
    name: "BalliQ",
    title: "Building a football trivia game for iOS and Android, and the site that launched it",
    tags: ["Mobile App", "Landing Page"],
    comment: "Football trivia app I co-founded · side project, 2025–now",
    summary: {
      text: "BalliQ is a football trivia game: four solo modes, a daily challenge, party games and a leaderboard. As co-founder and lead frontend developer, on the side, I built most of the Flutter app's screens and the balliqgame.com landing page.",
      outcomes: ["Live on the App Store and Google Play", "Fully localised into French, 584 strings", "Light and warm dark themes on every screen"],
    },
    role: "Co-founder, Lead Frontend Developer (Flutter & Web)",
    timeline: "Dec 2025 to Present",
    team: [
      me("Co-founder, Lead Frontend Developer (Flutter & Web)"),
      { initials: "NM", name: "Nana Yaw Kwakye Mensah", role: "Database Engineer" },
      { initials: "LY", name: "Leslie Yahans", role: "Founder & CEO" },
    ],
    screenshots: shots("balliq", [
      "balliq-landing.png",
      "app-home.png",
      "app-quiz.png",
      "app-progress.png",
      "app-compete.png",
      "app-dark.png",
      "app-french.png",
      "landing-play-modes.png",
      "landing-quick-quizzes.png",
      "landing-about.png",
      "landing-how-it-works.png",
      "landing-progression.png",
    ]),
    site: site("https://www.balliqgame.com", "BalliQ – Official Football Quiz Game for iPhone & Android", true, "/case-studies/balliq/balliq-landing.png"),
  },
]

// "can't be shown here" page with a way out
const SIDE_PROJECTS: SideProject[] = [
  {
    slug: "circles",
    name: "Circles",
    tags: ["Flutter", "Mobile App"],
    comment: "My private feed app for close groups · in development",
    readme: true,
    screenshots: shots("circles", ["circles-feed.png", "circle-details.png"]),
    site: site("https://circles-fd027.web.app", "Circles: a private feed for your people", true),
  },
  {
    slug: "beyondh1b",
    name: "BeyondH1B",
    tags: ["B2B SaaS", "LegalTech"],
    comment: "Admin frontend for AI visa assessments · 2025–now",
    readme: true,
    screenshots: shots("beyondh1b", ["beyondh1b-cover.png", "hero.png", "about-page.png", "assesment.png", "documents.png"]),
    // No site link while beyondh1b.com is paused (HTTP 402 since 2026-10-26; the Read Me says so). When it's back:
    // site: site("https://beyondh1b.com", null, false, "/case-studies/beyondh1b/hero.png"),
  },
  {
    slug: "aviris-ui",
    name: "Aviris UI",
    tags: ["React", "TypeScript"],
    comment: "My component library on shadcn/ui, with a CLI and docs site",
    readme: true,
    screenshots: shots("aviris-ui", ["aviris-ui-home.png", "why-aviris.png", "features.png", "templates.png"]),
    site: site("https://aviris-ui.vercel.app", "Aviris", true),
  },
  {
    slug: "quube",
    name: "Quube Landing Page",
    tags: ["Next.js", "Landing Page"],
    comment: "Marketing site for a software studio · 2025",
    readme: true,
    screenshots: shots("quube", ["quube-home.jpg", "selected-work.jpg", "services.jpg", "process.jpg", "pricing.jpg", "case-study-page.jpg"]),
    site: site("https://www.quube.tech", "We Turn Imagination Into Working Software | Quube", true),
  },
]

const GROUPS: Group[] = [
  {
    slug: "renmo",
    name: "Renmo",
    tags: ["FinTech", "Internal Tools"],
    comment: "Fintech ops platform and client app · 2025–now",
    studies: ["renmo-flow", "renmo-client", "renmo-super-admin"],
  },
]

const caseStudy = (slug: string) => CASE_STUDIES.find((s) => s.slug === slug)
// The case study or side project a Read Me or screenshot belongs to
const entryOf = (slug: string): CaseStudy | SideProject | undefined => caseStudy(slug) ?? SIDE_PROJECTS.find((p) => p.slug === slug)
const groupOf = (slug: string) => GROUPS.find((g) => g.studies.includes(slug as Slug))
// What a project folder holds: a group, a case study or a side project
const folderProject = (slug: string): Group | CaseStudy | SideProject | undefined =>
  GROUPS.find((g) => g.slug === slug) ?? caseStudy(slug) ?? SIDE_PROJECTS.find((p) => p.slug === slug)
// The project behind a web doc, which only projects with a site have
function project(slug: string) {
  const p = caseStudy(slug) ?? SIDE_PROJECTS.find((p) => p.slug === slug)
  return p?.site && { name: p.name, site: p.site }
}

// The Case Studies list: a group stands where its first study would
const CASE_FOLDERS = CASE_STUDIES.flatMap((s): (Group | CaseStudy)[] => {
  const group = groupOf(s.slug)
  return !group ? [s] : group.studies[0] === s.slug ? [group] : []
})

const SUBS: Record<Sub, string> = { screenshots: "Screenshots", team: "Team" }

// Project folders and case studies' subfolders are Projects places ("case:papermap", "case:papermap/team",
// "side:revita"), so the window's back/forward stack covers them
const folderId = (slug: string, sub?: Sub) =>
  `${SIDE_PROJECTS.some((p) => p.slug === slug) ? "side" : "case"}:${slug}${sub ? `/${sub}` : ""}`

function folderOf(placeId: string): { slug: string; sub: Sub | null } | null {
  const [, kind, name, sub] = placeId.match(/^(case|side):([^/]+)(?:\/(.+))?$/) ?? []
  const found = kind === "case" ? (GROUPS.find((g) => g.slug === name) ?? caseStudy(name)) : SIDE_PROJECTS.find((p) => p.slug === name)
  // Screenshots only where there are some; Team only for case studies
  const hasSub = sub === "screenshots" ? !!found && "screenshots" in found && !!found.screenshots?.length : sub === "team" && !!found && "team" in found
  if (!found || (sub !== undefined && !hasSub)) {
    return null
  }
  return { slug: found.slug, sub: (sub as Sub | undefined) ?? null }
}

const slugOf = (placeId: string) => folderOf(placeId)?.slug ?? null

function folderLabel(placeId: string) {
  const folder = folderOf(placeId)
  return folder && (folder.sub ? SUBS[folder.sub] : folderProject(folder.slug)!.name)
}

function filesOf(study: Group | CaseStudy | SideProject, sub: Sub | null = null): CaseFile[] {
  const { slug } = study
  if ("studies" in study) {
    return study.studies.map((s) => ({ name: caseStudy(s)!.name, kind: "folder", folder: folderId(s) }))
  }
  const link: CaseFile[] = study.site ? [{ name: study.site.label, kind: "web", doc: { kind: "web", slug } }] : []
  const isCase = "team" in study
  if (sub === "screenshots") {
    return (study.screenshots ?? []).map((s, image) => ({
      name: s.file,
      kind: "image",
      thumb: s.src,
      doc: { kind: "images", slug, image },
    }))
  }
  if (sub === "team") {
    return !isCase ? [] : study.team.map((m, member) => ({ name: m.name, kind: "contact", doc: { kind: "team", slug, member } }))
  }
  return [
    ...(isCase || study.readme ? [{ name: "Read Me", kind: "readme", doc: { kind: "readme", slug } } as const] : []),
    ...(study.screenshots?.length ? [{ name: SUBS.screenshots, kind: "folder", folder: folderId(slug, "screenshots") } as const] : []),
    ...(isCase ? [{ name: SUBS.team, kind: "folder", folder: folderId(slug, "team") } as const] : []),
    ...link,
  ]
}

// One window per key: opening a file whose window is open brings it forward. A study's screenshots share one viewer
// and its people one Team window, so `image` and `member` aren't part of it. Every site shares one browser window,
// as tabs
const docKey = (doc: Doc) => (doc.kind === "web" ? "web" : `${doc.kind}:${doc.slug}`)

function docTitle(doc: Doc) {
  if (doc.kind === "web") {
    return project(doc.slug)?.site.label ?? "Start Page" // the Start Page is the one tab without a project
  }
  const study = entryOf(doc.slug)!
  switch (doc.kind) {
    case "readme":
      return `${study.name} — Read Me`
    case "team":
      return `${study.name} — Team`
    case "images":
      return study.screenshots![doc.image ?? 0].file
  }
}

const stepImage = (index: number, delta: 1 | -1, count: number) =>
  Math.min(Math.max(index + delta, 0), count - 1)

export {
  CASE_FOLDERS,
  CASE_STUDIES,
  caseStudy,
  docKey,
  docTitle,
  entryOf,
  filesOf,
  folderId,
  folderLabel,
  folderOf,
  folderProject,
  groupOf,
  project,
  SIDE_PROJECTS,
  slugOf,
  stepImage,
  type CaseFile,
  type CaseStudy,
  type Doc,
  type DocKind,
  type Group,
  type SideProject,
  type Site,
  type Slug,
  type Sub,
  type TeamMember,
}

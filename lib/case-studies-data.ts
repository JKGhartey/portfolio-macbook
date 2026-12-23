// The case studies in Projects: each is a folder holding Read Me, a Screenshots and a Team subfolder, and a site
// link. Files open in their own windows. Prose lives in content/case-studies/<slug>.md; this is the structured part.
// Copied from ~/Projects/portfolio-3 (constants/work.ts).
// Side projects are folders too: their site link, plus a short Read Me (content/projects/<slug>.md) and Screenshots
// when they have them. A group (Renmo) is a folder of case studies

type Slug = "papermap" | "renmo-flow" | "renmo-client" | "renmo-super-admin" | "fcms" | "duly-website" | "symliq-website" | "balliq"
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
    slug: "fcms",
    name: "FuelCredit",
    title: "Building fuel on credit for drivers whose phones can't run apps",
    tags: ["FinTech", "Next.js"],
    comment: "Fuel on credit over USSD · Duly Technologies, 2026–now",
    summary: {
      text: "FuelCredit lets taxi and trotro drivers in Ghana get fuel now and pay it back by MoMo within a day. At Duly Technologies I built it end to end for AD-Viesta Consultancy: USSD menus for any phone, NIA identity checks, MoMo repayments, and a portal for stations and the office.",
      outcomes: ["Fuel and repayment from any phone, over USSD", "Every cedi in one double-entry ledger", "Online at fuelcredit.app since December 2026"],
    },
    role: "Full Stack Engineer",
    timeline: "Sep 2026 to Present",
    team: [me("Full Stack Engineer"), { initials: "SZ", name: "Shaibu Zachariyya", role: "Azure & MySQL Deployment" }],
    // Opens on the login page. Sends no framing headers, checked 2026-12-23
    site: site("https://fuelcredit.app", "Log in to FuelCredit | Fuel on credit for drivers in Ghana", true, "/case-studies/fcms/login.png"),
    // The office portal on the 30-driver sample network (apps/api/prisma/e2e-network.ts), no real drivers
    screenshots: shots("fcms", [
      "fcms-overview.png",
      "login.png",
      "signup.png",
      "station.png",
      "driver.png",
      "drivers.png",
      "stations.png",
      "settings.png",
    ]),
  },
  {
    slug: "duly-website",
    name: "Duly Website",
    title: "Designing and building a software studio's site around one promise: working software in 14 days",
    tags: ["Landing Page", "Next.js"],
    comment: "Studio site, six pages and twelve case studies · 2026",
    summary: {
      text: "Duly Technologies is a software studio in Accra. I designed and built its new site in a week: a home page that leads with a 14-day demo, services, industries backed by real projects, twelve client case studies, and an enquiry form that can't lose a message.",
      outcomes: ["Six pages and twelve case studies in a week", "Every sector claim backed by a real project", "An enquiry form that never loses what was typed"],
    },
    role: "Lead Frontend Engineer (Design & Build)",
    timeline: "Dec 2026",
    team: [me("Lead Frontend Engineer")],
    // No <title> in the served HTML (checked 2026-12-21), so the host stands in
    site: site("https://dulytechnologies.com", null, true),
    screenshots: shots("duly", [
      "duly-home.png",
      "services.png",
      "process.png",
      "industries.png",
      "work.png",
      "case-study.png",
      "about.png",
      "contact.png",
    ]),
  },
  {
    slug: "symliq-website",
    name: "Symliq Website",
    title: "Redesigning a software studio's site so it stops looking like a template",
    tags: ["Landing Page", "Next.js"],
    comment: "Studio site redesign · 2026",
    summary: {
      text: "Symliq is a software studio in Accra whose site was a generic template. As lead for frontend and design I redesigned it with details of its own (split-flap headings, seven-segment numbers, a button you press like a key) and plain copy about what Symliq does.",
      outcomes: ["A template site replaced by a design of its own", "Every animation with a reduced-motion state", "A written design system the team can extend"],
    },
    role: "Lead Frontend & Design",
    timeline: "Dec 2026",
    team: [me("Lead Frontend & Design")],
    site: site("https://symliq.com", "Symliq · Websites, apps and custom software, built in Accra", true),
    // before-*: the old symliq.com, still live on 2026-12-18
    screenshots: shots("symliq", [
      "symliq-home.png",
      "before-home.png",
      "before-services.png",
      "services.png",
      "services-mobile-design.png",
      "stack.png",
      "process.png",
      "work.png",
      "about.png",
      "contact.png",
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
  {
    slug: "duly",
    name: "Duly Technologies",
    tags: ["FinTech", "Landing Page"],
    comment: "Fuel credit system and the studio's own site · 2026–now",
    studies: ["fcms", "duly-website"],
  },
]

export { CASE_STUDIES, GROUPS, SIDE_PROJECTS, type CaseStudy, type Group, type SideProject, type Site, type Slug, type TeamMember }

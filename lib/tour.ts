// The guided tour: banners from me in Messages that lead a first-time visitor from one stop to the next.
// This is the trail itself; components/macos/tour drives it

type Stop = "about" | "resume" | "work" | "renmo" | "projects" | "ai"
type BannerId = "hello" | "work" | "more" | "ai" | "talk"
// What a banner button or desktop file opens: an app id, a case study's Read Me ("work" is the best work's) or
// Projects' Case Studies
type Target = "about" | "resume" | "work" | "renmo" | "balliq" | "projects" | "notes" | "calendar" | "contact" | "cursor"
type Action = { label: string; open: Target | null } // null: Later, ends the trail
type Banner = { id: BannerId; title: string; body?: string; actions: Action[] }
// shown: banners offered this visit (each shows once); done: stops finished, in any order
type Tour = { ended: boolean; shown: BannerId[]; done: Stop[] }

// The case study the tour, the name card and a new tab lead with
const BEST_WORK = "papermap"

// The targets that open a case study's Read Me, and which one
const READMES: Partial<Record<Target, string>> = { work: BEST_WORK, renmo: "renmo-flow", balliq: "balliq" }

const START: Tour = { ended: false, shown: [], done: [] }

const BANNERS: Record<BannerId, Banner> = {
  hello: {
    id: "hello",
    title: "Hey 👋 I'm Jerome",
    body: "Senior frontend engineer in Accra. Want the 2-minute tour?",
    actions: [
      { label: "Start here", open: "about" },
      { label: "Resume", open: "resume" },
    ],
  },
  work: {
    id: "work",
    title: "Want to see the work I'm proudest of?",
    body: "An AI data platform for small teams, and how chat onboarding lifted completion by about 50%.",
    actions: [
      { label: "Open Papermap", open: "work" },
      { label: "Later", open: null },
    ],
  },
  more: {
    id: "more",
    title: "Want to see more of my work?",
    body: "Renmo: one application followed through the three apps I lead.",
    actions: [
      { label: "Open Renmo", open: "renmo" },
      { label: "How I work with AI", open: "notes" },
    ],
  },
  ai: {
    id: "ai",
    title: "Curious how I work with AI day to day?",
    body: "The rules I give agents, and where it still goes wrong.",
    actions: [
      { label: "Read the note", open: "notes" },
      { label: "Later", open: null },
    ],
  },
  talk: {
    id: "talk",
    title: "That's the tour. Want to talk?",
    body: "30-minute slots this week.",
    actions: [
      { label: "Book a call", open: "calendar" },
      { label: "Email me", open: "contact" },
      { label: "Keep going", open: "cursor" },
    ],
  },
}

// The banner each stop leads to once it's finished. The resume skips About (it already says who I am) and goes
// straight to the best work
const NEXT: Record<Stop, BannerId> = { about: "work", resume: "work", work: "more", renmo: "ai", projects: "ai", ai: "talk" }
// Banners that send the visitor to a stop; one they've already finished is skipped for the stop after it
const LEADS_TO: Partial<Record<BannerId, Stop>> = { work: "work", ai: "ai" }

function offer(tour: Tour, id: BannerId): { tour: Tour; banner: BannerId | null } {
  const stop = LEADS_TO[id]
  if (stop && tour.done.includes(stop)) {
    return offer(tour, NEXT[stop])
  }
  // "That's the tour" only after there's been one: closing Notes straight from the Dock isn't the end of a tour
  if (tour.ended || tour.shown.includes(id) || (id === "talk" && !tour.done.includes("work"))) {
    return { tour, banner: null }
  }
  return { tour: { ...tour, shown: [...tour.shown, id] }, banner: id }
}

// A stop's window was closed or read to the end. Renmo and Projects lead on only once "more" has shown: opened
// from the desktop or the Dock before then, they're off the trail
function finish(tour: Tour, stop: Stop): { tour: Tour; banner: BannerId | null } {
  const next = tour.done.includes(stop) ? tour : { ...tour, done: [...tour.done, stop] }
  if ((stop === "renmo" || stop === "projects") && !tour.shown.includes("more")) {
    return { tour: next, banner: null }
  }
  return offer(next, NEXT[stop])
}

const end = (tour: Tour): Tour => ({ ...tour, ended: true })

// Messages in the Dock picks the trail up again, even after Later: the banner after the last stop finished (done
// stops skipped, as on the trail), or hello if nothing's finished or that banner can't show yet
function replay(tour: Tour): { tour: Tour; banner: BannerId | null } {
  const fresh = { ...tour, ended: false, shown: [] }
  const last = tour.done.at(-1)
  const r = last ? offer(fresh, NEXT[last]) : { tour: fresh, banner: null }
  return r.banner ? r : offer(fresh, "hello")
}

// A Preview window with no file is Resume.pdf
const APP_STOPS: Record<string, Stop> = { about: "about", preview: "resume", projects: "projects", notes: "ai" }

// Which stop a window is: About, the best work's or Renmo's Read Me, a Projects window, or Notes (it opens on the
// AI note)
function stopOf(w: { app: string; doc?: { kind: string; slug: string } }): Stop | null {
  if (w.doc?.kind === "readme") {
    return w.doc.slug === BEST_WORK ? "work" : w.doc.slug === READMES.renmo ? "renmo" : null
  }
  if (w.doc) {
    return null
  }
  return APP_STOPS[w.app] ?? null
}

const nearBottom = (scrollTop: number, clientHeight: number, scrollHeight: number) =>
  scrollHeight - scrollTop - clientHeight <= 80

// How a stop's window can be finished. Projects and the resume only by closing them: someone scrolling through
// either is still reading, and the resume's pages can't be measured
const counts = (stop: Stop, how: "close" | "scroll" | "idle") => how === "close" || (stop !== "projects" && stop !== "resume")

// A banner as shown on this trail. The best work's banner says so when its window is already open (a new tab starts
// on it), rather than offering to open it. The last one's third button offers more work to anyone who took the AI
// note first and never opened Projects; everyone else gets the site's source
function bannerOf(tour: Tour, id: BannerId, workOpen = false): Banner {
  const banner = BANNERS[id]
  if (id === "work" && workOpen) {
    return {
      ...banner,
      title: "The work I'm proudest of is already open",
      actions: [{ label: "Show Papermap", open: "work" }, banner.actions[1]],
    }
  }
  if (id !== "talk" || tour.done.includes("projects")) {
    return banner
  }
  return { ...banner, actions: [...banner.actions.slice(0, -1), { label: "See more work", open: "projects" }] }
}

// True until this browser has seen the hello banner. Blocked storage counts as a first visit
function firstVisit(storage: Pick<Storage, "getItem"> | undefined) {
  try {
    return !storage?.getItem("tour-v1")
  } catch {
    return true
  }
}

// Called when the hello banner actually shows, not on load: a tab opened in the background hasn't seen it yet
function markVisited(storage: Pick<Storage, "setItem"> | undefined) {
  try {
    storage?.setItem("tour-v1", "1")
  } catch {}
}

// The trail lives in sessionStorage beside the windows (lib/window-session.ts), so a refresh remembers Later and
// what's done. Junk or blocked storage starts fresh
const TRAIL = "tour-trail-v1"
const isList = (v: unknown, of: readonly string[]) => Array.isArray(v) && v.every((x) => of.includes(x))
const BANNER_IDS = Object.keys(BANNERS)

function loadTour(storage: Pick<Storage, "getItem"> | undefined): Tour {
  try {
    const t = JSON.parse(storage?.getItem(TRAIL) ?? "null")
    return t && typeof t.ended === "boolean" && isList(t.shown, BANNER_IDS) && isList(t.done, Object.keys(NEXT))
      ? { ended: t.ended, shown: t.shown, done: t.done }
      : START
  } catch {
    return START
  }
}

function saveTour(storage: Pick<Storage, "setItem"> | undefined, tour: Tour) {
  try {
    storage?.setItem(TRAIL, JSON.stringify(tour))
  } catch {}
}

export { BANNERS, BEST_WORK, bannerOf, counts, end, finish, firstVisit, loadTour, markVisited, nearBottom, offer, READMES, replay, saveTour, START, stopOf }
export type { Action, Banner, BannerId, Stop, Target, Tour }

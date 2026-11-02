// Run: pnpm test
import assert from "node:assert/strict"
import { test } from "node:test"

import { BANNERS, bannerOf, counts, end, finish, firstVisit, loadTour, markVisited, nearBottom, offer, replay, saveTour, START, stopOf } from "./tour.ts"

test("the main path: About → Best work → More work → (Renmo closed) AI → Talk", () => {
  let t = START
  let r = finish(t, "about")
  assert.equal(r.banner, "work")
  t = r.tour
  r = finish(t, "work")
  assert.equal(r.banner, "more")
  t = r.tour
  r = finish(t, "renmo")
  assert.equal(r.banner, "ai")
  t = r.tour
  r = finish(t, "ai")
  assert.equal(r.banner, "talk")
})

test("closing Renmo or Projects offers the AI note only after the more banner", () => {
  assert.equal(finish(START, "renmo").banner, null)
  assert.equal(finish(START, "projects").banner, null)
  const t = { ...START, shown: ["more"], done: ["work"] }
  assert.equal(finish(t, "projects").banner, "ai")
})

test("the more banner opens Renmo", () => {
  assert.deepEqual(BANNERS.more.actions[0], { label: "Open Renmo", open: "renmo" })
})

test("skips a banner whose stop is already done", () => {
  // Best work read first, as if its banner never showed: finishing About goes straight to "more"
  const t = { ...finish(START, "work").tour, shown: [] }
  assert.equal(finish(t, "about").banner, "more")
  const u = { ...finish(START, "ai").tour, shown: ["more"], done: ["work", "ai"] }
  assert.equal(finish(u, "projects").banner, "talk")
})

test("each banner shows once per visit, and nothing shows once the trail has ended", () => {
  const t = finish(START, "about").tour
  assert.equal(finish({ ...t, done: [] }, "about").banner, null)
  assert.equal(finish(end(START), "about").banner, null)
  assert.equal(offer(end(START), "hello").banner, null)
  assert.deepEqual(finish(end(START), "about").tour.done, ["about"])
})

test("offer shows hello once", () => {
  const r = offer(START, "hello")
  assert.equal(r.banner, "hello")
  assert.equal(offer(r.tour, "hello").banner, null)
})

test("stopOf maps windows to stops", () => {
  assert.equal(stopOf({ app: "about" }), "about")
  assert.equal(stopOf({ app: "projects", doc: { kind: "readme", slug: "papermap" } }), "work")
  assert.equal(stopOf({ app: "projects", doc: { kind: "readme", slug: "renmo-flow" } }), "renmo")
  assert.equal(stopOf({ app: "projects", doc: { kind: "readme", slug: "balliq" } }), null)
  assert.equal(stopOf({ app: "projects" }), "projects")
  assert.equal(stopOf({ app: "notes" }), "ai")
  assert.equal(stopOf({ app: "terminal" }), null)
})

test("nearBottom is within 80px of the end", () => {
  assert.equal(nearBottom(920, 600, 1600), true)
  assert.equal(nearBottom(919, 600, 1600), false)
  assert.equal(nearBottom(0, 600, 650), true)
})

const memory = () => {
  const m = new Map()
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }
}

test("firstVisit stays true until markVisited (hello may never have shown)", () => {
  const storage = memory()
  assert.equal(firstVisit(storage), true)
  assert.equal(firstVisit(storage), true)
  markVisited(storage)
  assert.equal(firstVisit(storage), false)
})

test("firstVisit is true when storage throws or is missing", () => {
  const broken = {
    getItem: () => {
      throw new Error("blocked")
    },
    setItem: () => {},
  }
  assert.equal(firstVisit(broken), true)
  assert.equal(firstVisit(undefined), true)
})

test("every banner has 1–3 actions; hello opens About first", () => {
  for (const b of Object.values(BANNERS)) {
    assert.ok(b.actions.length >= 1 && b.actions.length <= 3, b.id)
  }
  assert.equal(BANNERS.hello.actions[0].open, "about")
})

test("talk waits for the best work: closing Notes straight from the Dock offers nothing", () => {
  assert.equal(finish(START, "ai").banner, null)
  assert.deepEqual(finish(START, "ai").tour.shown, [])
  const t = { ...START, done: ["work"] }
  assert.equal(finish(t, "ai").banner, "talk")
})

test("Projects is finished only by closing it; other stops by closing, scrolling or idling", () => {
  assert.equal(counts("projects", "close"), true)
  assert.equal(counts("projects", "scroll"), false)
  assert.equal(counts("projects", "idle"), false)
  assert.equal(counts("about", "idle"), true)
  assert.equal(counts("work", "scroll"), true)
})

test("the trail survives a refresh through storage; junk or blocked storage starts fresh", () => {
  const storage = memory()
  const t = end(finish(START, "about").tour)
  saveTour(storage, t)
  assert.deepEqual(loadTour(storage), t)
  storage.setItem("tour-trail-v1", "{\"ended\":\"yes\"}")
  assert.deepEqual(loadTour(storage), START)
  const broken = { getItem: () => { throw new Error("blocked") }, setItem: () => { throw new Error("blocked") } }
  assert.deepEqual(loadTour(broken), START)
  saveTour(broken, t)
  assert.deepEqual(loadTour(undefined), START)
})

test("closing the resume leads to the best work; reading it doesn't end it", () => {
  assert.equal(stopOf({ app: "preview" }), "resume")
  assert.equal(stopOf({ app: "preview", doc: { kind: "images", slug: "renmo-flow" } }), null)
  assert.equal(finish(START, "resume").banner, "work")
  assert.equal(counts("resume", "close"), true)
  assert.equal(counts("resume", "scroll"), false)
  assert.equal(counts("resume", "idle"), false)
})

test("the last banner offers more work to anyone who hasn't seen Projects yet", () => {
  const skipped = { ...START, done: ["work", "ai"] }
  assert.deepEqual(bannerOf(skipped, "talk").actions.at(-1), { label: "See more work", open: "projects" })
  const seen = { ...START, done: ["work", "projects", "ai"] }
  assert.deepEqual(bannerOf(seen, "talk").actions.at(-1), { label: "Keep going", open: "cursor" })
  assert.equal(bannerOf(skipped, "work"), BANNERS.work)
})

test("the best work's banner doesn't offer to open it when it's already open", () => {
  const banner = bannerOf(START, "work", true)
  assert.equal(banner.title, "The work I'm proudest of is already open")
  assert.deepEqual(banner.actions[0], { label: "Show Papermap", open: "work" })
  assert.equal(bannerOf(START, "hello", true), BANNERS.hello)
})

test("Messages replays the trail: hello before anything's done, else the banner after the last stop", () => {
  assert.equal(replay(START).banner, "hello")
  // Later ended the trail and hello already showed: replay brings it back anyway
  assert.equal(replay(end({ ...START, shown: ["hello"] })).banner, "hello")
  const afterAbout = finish(START, "about").tour
  assert.equal(replay(end(afterAbout)).banner, "work")
  assert.equal(replay(end(afterAbout)).tour.ended, false)
  // A done stop is skipped, as on the trail itself
  assert.equal(replay({ ...START, done: ["about", "work"] }).banner, "more")
  // The AI note alone can't offer "That's the tour" (it needs the best work first): fall back to hello
  assert.equal(replay({ ...START, done: ["ai"] }).banner, "hello")
})

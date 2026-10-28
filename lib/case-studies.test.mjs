// Run: pnpm test
import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { test } from "node:test"

import {
  CASE_FOLDERS,
  CASE_STUDIES,
  caseStudy,
  closeTab,
  docKey,
  docTitle,
  filesOf,
  folderId,
  folderLabel,
  folderOf,
  folderProject,
  groupOf,
  openTab,
  SIDE_PROJECTS,
  slugOf,
  stepImage,
} from "./case-studies.ts"

test("six case studies, in order; Case Studies lists Renmo's three as one folder", () => {
  assert.deepEqual(
    CASE_STUDIES.map((s) => s.slug),
    ["papermap", "renmo-flow", "renmo-client", "renmo-super-admin", "beyondh1b", "balliq"]
  )
  assert.deepEqual(
    CASE_FOLDERS.map((s) => s.slug),
    ["papermap", "renmo", "beyondh1b", "balliq"]
  )
})

test("the Renmo folder holds its three case studies as folders; it has no subfolders of its own", () => {
  assert.equal(folderId("renmo"), "case:renmo")
  assert.equal(folderLabel("case:renmo"), "Renmo")
  assert.deepEqual(filesOf(folderProject("renmo")), [
    { name: "Renmo, end to end", kind: "folder", folder: "case:renmo-flow" },
    { name: "Renmo Client", kind: "folder", folder: "case:renmo-client" },
    { name: "Renmo Super Admin", kind: "folder", folder: "case:renmo-super-admin" },
  ])
  assert.equal(folderOf("case:renmo/team"), null)
  assert.equal(groupOf("renmo-client").slug, "renmo")
  assert.equal(groupOf("papermap"), undefined)
})

test("a case study without a site has no link file", () =>
  assert.deepEqual(
    filesOf(caseStudy("renmo-super-admin")).map((f) => f.name),
    ["Read Me", "Screenshots", "Team"]
  ))

test("every screenshot, site screenshot and markdown image exists in public/", () => {
  for (const s of CASE_STUDIES) {
    for (const src of [...s.screenshots.map((x) => x.src), s.site?.screenshot].filter(Boolean)) {
      assert.ok(existsSync(`public${src}`), src)
    }
    const md = readFileSync(`content/case-studies/${s.slug}.md`, "utf8")
    for (const [, src] of md.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)) {
      assert.ok(existsSync(`public${src}`), src)
    }
  }
})

// Checked 2026-10-26: papermap.ai forbids framing; renmohomes.com redirects through plain http (blocked inside an
// https page), so the canonical https host is used; beyondh1b.com's deployment is disabled (HTTP 402). Checked
// 2026-10-28: balliqgame.com redirects to www, which sends no framing headers
test("site links and embedding", () =>
  assert.deepEqual(
    CASE_STUDIES.map((s) => [s.site?.url, s.site?.embeddable]),
    [
      ["https://papermap.ai", false],
      [undefined, undefined],
      ["https://www.renmo.homes", true],
      [undefined, undefined],
      ["https://beyondh1b.com", false],
      ["https://www.balliqgame.com", true],
    ]
  ))

test("owner listed first in every team, once", () =>
  CASE_STUDIES.forEach((s) => {
    assert.equal(s.team[0].me, true)
    assert.equal(s.team[0].name, "Jerome Ghartey")
    assert.equal(s.team.filter((m) => m.me).length, 1)
  }))

test("a case-study folder: Read Me, Screenshots and Team subfolders, then the site link", () => {
  const files = filesOf(caseStudy("papermap"))
  assert.deepEqual(
    files.map((f) => [f.name, f.kind]),
    [
      ["Read Me", "readme"],
      ["Screenshots", "folder"],
      ["Team", "folder"],
      ["papermap.ai", "web"],
    ]
  )
  assert.equal(files[1].folder, "case:papermap/screenshots")
  assert.equal(files[2].folder, "case:papermap/team")
})

test("the Screenshots subfolder: one thumbnail per screenshot, each opening the viewer at itself", () => {
  const s = caseStudy("papermap")
  const files = filesOf(s, "screenshots")
  assert.deepEqual(files.map((f) => f.name), s.screenshots.map((x) => x.file))
  assert.ok(files.every((f) => f.kind === "image" && f.thumb))
  assert.deepEqual(files[1].doc, { kind: "images", slug: "papermap", image: 1 })
})

test("the Team subfolder: one contact card per person, each opening the team at that person", () => {
  const s = caseStudy("renmo-client")
  const files = filesOf(s, "team")
  assert.deepEqual(files.map((f) => f.name), s.team.map((m) => m.name))
  assert.ok(files.every((f) => f.kind === "contact"))
  assert.deepEqual(files[2].doc, { kind: "team", slug: "renmo-client", member: 2 })
})

test("folderId and folderOf round-trip, subfolders included; other place ids are not folders", () => {
  assert.deepEqual(folderOf(folderId("renmo-client")), { slug: "renmo-client", sub: null })
  assert.deepEqual(folderOf(folderId("renmo-client", "team")), { slug: "renmo-client", sub: "team" })
  assert.equal(slugOf(folderId("renmo-client", "screenshots")), "renmo-client")
  for (const id of ["recents", "case", "case:nope", "case:renmo-client/nope", "tag:Red"]) {
    assert.equal(folderOf(id), null, id)
    assert.equal(slugOf(id), null, id)
  }
})

test("folderLabel names folders and subfolders", () => {
  assert.equal(folderLabel("case:beyondh1b"), "BeyondH1B")
  assert.equal(folderLabel("case:beyondh1b/screenshots"), "Screenshots")
  assert.equal(folderLabel("case:beyondh1b/team"), "Team")
  assert.equal(folderLabel("recents"), null)
})

test("docKey ignores which team member, so a study has one Team window", () =>
  assert.equal(
    docKey({ kind: "team", slug: "renmo", member: 3 }),
    docKey({ kind: "team", slug: "renmo" })
  ))

test("docKey ignores which image, so a folder has one viewer", () =>
  assert.equal(
    docKey({ kind: "images", slug: "renmo", image: 3 }),
    docKey({ kind: "images", slug: "renmo", image: 0 })
  ))

test("docTitle", () => {
  assert.equal(docTitle({ kind: "readme", slug: "papermap" }), "Papermap — Read Me")
  assert.equal(docTitle({ kind: "team", slug: "papermap" }), "Papermap — Team")
  assert.equal(
    docTitle({ kind: "images", slug: "papermap", image: 0 }),
    caseStudy("papermap").screenshots[0].file
  )
  assert.equal(docTitle({ kind: "web", slug: "papermap" }), "papermap.ai")
})

test("stepImage clamps at both ends", () => {
  assert.equal(stepImage(0, -1, 4), 0)
  assert.equal(stepImage(3, 1, 4), 3)
  assert.equal(stepImage(1, 1, 4), 2)
})

test("site links share one browser window, one tab per case study", () => {
  assert.equal(docKey({ kind: "web", slug: "renmo" }), docKey({ kind: "web", slug: "papermap" }))
  let doc = openTab(undefined, "renmo")
  assert.deepEqual(doc, { kind: "web", slug: "renmo", tabs: ["renmo"] })
  doc = openTab(doc, "papermap")
  assert.deepEqual(doc, { kind: "web", slug: "papermap", tabs: ["renmo", "papermap"] })
  // Opening a site that's already open switches to its tab rather than adding another
  doc = openTab(doc, "renmo")
  assert.deepEqual(doc, { kind: "web", slug: "renmo", tabs: ["renmo", "papermap"] })
})

test("closing a tab selects its neighbour, like Safari; closing the last closes the window", () => {
  const three = { kind: "web", slug: "renmo", tabs: ["papermap", "renmo", "beyondh1b"] }
  assert.deepEqual(closeTab(three, "renmo"), { kind: "web", slug: "beyondh1b", tabs: ["papermap", "beyondh1b"] })
  assert.deepEqual(closeTab(three, "beyondh1b"), { kind: "web", slug: "renmo", tabs: ["papermap", "renmo"] })
  const lastTab = { kind: "web", slug: "beyondh1b", tabs: ["papermap", "beyondh1b"] }
  assert.deepEqual(closeTab(lastTab, "beyondh1b"), { kind: "web", slug: "papermap", tabs: ["papermap"] })
  assert.equal(closeTab({ kind: "web", slug: "renmo", tabs: ["renmo"] }, "renmo"), null)
})

test("a side project is a folder holding only its site link, which opens as a browser tab", () => {
  const revita = SIDE_PROJECTS.find((p) => p.slug === "revita")
  const id = folderId("revita")
  assert.equal(id, "side:revita")
  assert.deepEqual(folderOf(id), { slug: "revita", sub: null })
  assert.equal(folderLabel(id), "Revita Shop")
  assert.deepEqual(filesOf(revita), [
    { name: "revita-plum.vercel.app", kind: "web", doc: { kind: "web", slug: "revita" } },
  ])
  // Side projects have no subfolders, and their ids don't resolve as case studies (or the reverse)
  assert.equal(folderOf("side:revita/team"), null)
  assert.equal(folderOf("case:revita"), null)
  assert.equal(folderOf("side:renmo"), null)
  assert.equal(docTitle({ kind: "web", slug: "revita" }), "revita-plum.vercel.app")
  assert.deepEqual(openTab(openTab(undefined, "renmo"), "revita").tabs, ["renmo", "revita"])
})

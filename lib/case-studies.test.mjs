// Run: pnpm test
import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { test } from "node:test"

import {
  CASE_FOLDERS,
  CASE_STUDIES,
  caseStudy,
  docKey,
  docTitle,
  filesOf,
  folderId,
  folderLabel,
  folderOf,
  folderProject,
  groupOf,
  SIDE_PROJECTS,
  slugOf,
  stepImage,
} from "./case-studies.ts"
import { openTab } from "./browser-tabs.ts"

test("eight case studies, in order; Case Studies lists Renmo's three as one folder, and Duly's two", () => {
  assert.deepEqual(
    CASE_STUDIES.map((s) => s.slug),
    ["papermap", "renmo-flow", "renmo-client", "renmo-super-admin", "fcms", "duly-website", "symliq-website", "balliq"]
  )
  assert.deepEqual(
    CASE_FOLDERS.map((s) => s.slug),
    ["papermap", "renmo", "duly", "symliq-website", "balliq"]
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
  for (const p of SIDE_PROJECTS) {
    for (const src of [...(p.screenshots ?? []).map((x) => x.src), p.site?.screenshot].filter(Boolean)) {
      assert.ok(existsSync(`public${src}`), src)
    }
    if (p.readme) {
      const md = readFileSync(`content/projects/${p.slug}.md`, "utf8")
      for (const [, src] of md.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)) {
        assert.ok(existsSync(`public${src}`), src)
      }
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
      ["https://fuelcredit.app", true],
      ["https://dulytechnologies.com", true],
      ["https://symliq.com", true],
      ["https://www.balliqgame.com", true],
    ]
  ))

test("me listed first in every team, once", () =>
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
  assert.equal(folderLabel("case:balliq"), "BalliQ")
  assert.equal(folderLabel("case:balliq/screenshots"), "Screenshots")
  assert.equal(folderLabel("case:balliq/team"), "Team")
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

test("every site shares one browser window", () => {
  assert.equal(docKey({ kind: "web", slug: "renmo" }), docKey({ kind: "web", slug: "papermap" }))
})

test("a side project with a site holds its Read Me, Screenshots and site link, which opens as a browser tab", () => {
  const quube = SIDE_PROJECTS.find((p) => p.slug === "quube")
  const id = folderId("quube")
  assert.equal(id, "side:quube")
  assert.deepEqual(folderOf(id), { slug: "quube", sub: null })
  assert.equal(folderLabel(id), "Quube Landing Page")
  assert.deepEqual(
    filesOf(quube).map((f) => f.name),
    ["Read Me", "Screenshots", "www.quube.tech"]
  )
  assert.deepEqual(filesOf(quube).at(-1), { name: "www.quube.tech", kind: "web", doc: { kind: "web", slug: "quube" } })
  // Side projects have no subfolders, and their ids don't resolve as case studies (or the reverse)
  assert.equal(folderOf("side:quube/team"), null)
  assert.equal(folderOf("case:quube"), null)
  assert.equal(folderOf("side:renmo"), null)
  assert.equal(docTitle({ kind: "web", slug: "quube" }), "www.quube.tech")
  assert.deepEqual(openTab(openTab(undefined, "renmo"), "quube").tabs, ["renmo", "quube"])
})

test("a side project with a write-up and screenshots: Read Me, Screenshots, and no site link while it's offline; no Team", () => {
  const beyond = SIDE_PROJECTS.find((p) => p.slug === "beyondh1b")
  assert.equal(caseStudy("beyondh1b"), undefined)
  assert.equal(folderId("beyondh1b"), "side:beyondh1b")
  assert.deepEqual(
    filesOf(beyond).map((f) => [f.name, f.kind]),
    [
      ["Read Me", "readme"],
      ["Screenshots", "folder"],
    ]
  )
  assert.deepEqual(folderOf("side:beyondh1b/screenshots"), { slug: "beyondh1b", sub: "screenshots" })
  assert.equal(folderOf("side:beyondh1b/team"), null)
  assert.equal(filesOf(beyond, "screenshots").length, beyond.screenshots.length)
  assert.equal(docTitle({ kind: "readme", slug: "beyondh1b" }), "BeyondH1B — Read Me")
  assert.equal(docTitle({ kind: "images", slug: "beyondh1b", image: 1 }), beyond.screenshots[1].file)
})

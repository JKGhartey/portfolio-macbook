// Run: pnpm test
import assert from "node:assert/strict"
import { test } from "node:test"

import { closeTab, openTab, START_PAGE } from "./browser-tabs.ts"

test("site links share one browser window, one tab per case study", () => {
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

test("the Start Page is a tab like any other: sites open beside it, and it can be closed", () => {
  let doc = openTab(undefined, START_PAGE)
  doc = openTab(doc, "papermap")
  assert.deepEqual(doc, { kind: "web", slug: "papermap", tabs: [START_PAGE, "papermap"] })
  assert.deepEqual(closeTab(doc, START_PAGE), { kind: "web", slug: "papermap", tabs: ["papermap"] })
})

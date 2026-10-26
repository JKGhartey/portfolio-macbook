// Run: pnpm test
import assert from "node:assert/strict"
import { test } from "node:test"

import { searchMenus } from "./menus.ts"

const item = (label, extra = {}) => ({ type: "item", label, ...extra })
const menus = [
  { label: "File", items: [item("New Window"), { type: "separator" }, item("Close Window", { disabled: true })] },
  { label: "View", items: [item("as Icons"), { type: "submenu", label: "Group By", items: [item("Kind")] }] },
]
const found = (query) => searchMenus(menus, query).map((r) => [r.path.join(" › "), r.item.label])

test("searchMenus matches labels case-insensitively, greyed items included, like macOS Help", () => {
  assert.deepEqual(found("window"), [
    ["File", "New Window"],
    ["File", "Close Window"],
  ])
})

test("searchMenus looks inside submenus and reports the full path", () => {
  assert.deepEqual(found("kind"), [["View › Group By", "Kind"]])
})

test("searchMenus finds nothing for a blank or unmatched query", () => {
  assert.deepEqual(found(""), [])
  assert.deepEqual(found("   "), [])
  assert.deepEqual(found("zzz"), [])
})

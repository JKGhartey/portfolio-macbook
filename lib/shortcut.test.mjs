// Run: pnpm test
import assert from "node:assert/strict"
import { test } from "node:test"

import { isShortcut } from "./shortcut.ts"

const press = (key, mods = {}) => ({ key, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false, ...mods })

test("isShortcut matches ⌘ or Ctrl plus the key", () => {
  assert.equal(isShortcut(press("k", { metaKey: true }), "k"), true)
  assert.equal(isShortcut(press("k", { ctrlKey: true }), "k"), true)
  assert.equal(isShortcut(press("k"), "k"), false)
  assert.equal(isShortcut(press("j", { metaKey: true }), "k"), false)
})

test("isShortcut leaves Shift and Option combos to the browser (Ctrl+Shift+K is Firefox's console)", () => {
  assert.equal(isShortcut(press("K", { ctrlKey: true, shiftKey: true }), "k"), false)
  assert.equal(isShortcut(press("f", { metaKey: true, altKey: true }), "f"), false)
})

test("isShortcut keeps ⌘F apart from ⌃⌘F (Enter Full Screen)", () => {
  assert.equal(isShortcut(press("f", { metaKey: true, ctrlKey: true }), "f"), false)
})

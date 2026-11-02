// Run: pnpm test
import assert from "node:assert/strict"
import { test } from "node:test"

import { deviceFor, pack, paginate, rubberband, snapPage } from "./ios.ts"

test("deviceFor: Mac needs a precise pointer and a wide screen; the shorter side splits iPad from iPhone", () => {
  assert.equal(deviceFor(1440, 900, true), "macos")
  assert.equal(deviceFor(1366, 1024, false), "ipad") // iPad Pro, landscape
  assert.equal(deviceFor(820, 1180, false), "ipad")
  assert.equal(deviceFor(932, 430, false), "iphone") // iPhone Pro Max, landscape
  assert.equal(deviceFor(390, 844, false), "iphone")
  assert.equal(deviceFor(800, 600, true), "ipad") // small window with a mouse
})

test("deviceFor: the on-screen keyboard never turns an iPad into an iPhone", () => {
  // iPad Air in landscape, 820 tall; Safari with the keyboard up leaves ~400 of it
  assert.equal(deviceFor(1180, 400, false, 820), "ipad")
  assert.equal(deviceFor(1180, 750, false, 820), "ipad")
  // Split View: a narrow slice of an iPad still gets the phone layout
  assert.equal(deviceFor(375, 750, false, 820), "iphone")
  // A phone stays a phone, keyboard or not
  assert.equal(deviceFor(390, 420, false, 390), "iphone")
})

const app = (id) => ({ id })
const widget = (id) => ({ id, rows: 2 })
const ids = (pages) => pages.map((p) => p.map((t) => t.id).join(" "))

test("paginate: apps fill rows, a widget takes whole rows, and a tile that doesn't fit starts a page", () => {
  const tiles = [widget("W"), ...["a", "b", "c", "d", "e"].map(app), widget("X"), app("f")]
  // 4 rows: W (2) + a–d (1) + e (1) = 4; X needs 2 more → page 2
  assert.deepEqual(ids(paginate(tiles, 4, 4)), ["W a b c d e", "X f"])
  // 6 rows: e's row is part-filled, so X starts a fresh row (rows 5–6) and f overflows
  assert.deepEqual(ids(paginate(tiles, 4, 6)), ["W a b c d e X", "f"])
})

test("paginate: a widget taller than the page still gets a page of its own", () => {
  assert.deepEqual(ids(paginate([app("a"), widget("W"), app("b")], 4, 1)), ["a", "W", "b"])
})

test("snapPage: a flick moves one page, a slow drag settles on the nearest, ends clamp", () => {
  const w = 400
  assert.equal(snapPage(-100, -800, w, 0, 3), 1) // short fast flick left
  assert.equal(snapPage(-100, 0, w, 0, 3), 0) // short slow drag springs back
  assert.equal(snapPage(-250, 0, w, 0, 3), 1) // dragged past halfway
  assert.equal(snapPage(-100, -9000, w, 0, 3), 1) // never skips a page
  assert.equal(snapPage(50, 900, w, 0, 3), 0) // can't go before the first page
  assert.equal(snapPage(-820, -900, w, 2, 3), 2) // or past the last
})

test("rubberband: resists more the further you pull, never past the size", () => {
  assert.equal(rubberband(0, 400), 0)
  assert.ok(rubberband(100, 400) < 100)
  assert.ok(rubberband(10_000, 400) < 400)
  assert.equal(rubberband(-100, 400), -rubberband(100, 400))
})

// The iPad's grid: widgets are blocks among the icons, like iPadOS 15+
const block = (id, cols) => ({ id, cols, rows: 2 })
const at = (pages) => pages.map((p) => p.map((t) => `${t.id}@${t.row},${t.col}`).join(" "))
const icons = (n) => Array.from({ length: n }, (_, i) => app(String.fromCharCode(97 + i)))

test("pack: widgets sit side by side across the top and icons fill the rows below", () => {
  // Landscape: 6 columns, 4 rows; three 2-wide widgets fill rows 0-1, 11 icons fit in rows 2-3
  const pages = pack([block("P", 2), block("C", 2), block("S", 2), ...icons(11)], 6, 4)
  assert.equal(pages.length, 1)
  assert.deepEqual(pages[0].slice(0, 5).map((t) => `${t.id}@${t.row},${t.col}`), ["P@0,0", "C@0,2", "S@0,4", "a@2,0", "b@2,1"])
})

test("pack: icons fill the gap beside a widget before the next row", () => {
  // Portrait: 3-wide widgets in 6 columns; the third widget leaves 3 columns free beside it
  const [page] = pack([block("P", 3), block("C", 3), block("S", 3), ...icons(4)], 6, 7)
  assert.deepEqual(at([page]), ["P@0,0 C@0,3 S@2,0 a@2,3 b@2,4 c@2,5 d@3,3"])
})

test("pack: a tile that doesn't fit starts the next page, and later tiles follow it there", () => {
  // Short landscape: 3 rows. Two widgets take rows 0-1, the third needs two rows and only one is left
  const pages = pack([block("P", 3), block("C", 3), block("S", 3), ...icons(2)], 6, 3)
  assert.deepEqual(at(pages), ["P@0,0 C@0,3", "S@0,0 a@0,3 b@0,4"])
})

test("pack: a widget wider than the grid is clamped to it", () => {
  assert.deepEqual(at(pack([block("P", 9), app("a")], 4, 4)), ["P@0,0 a@2,0"])
  assert.deepEqual(pack([], 4, 4), [[]])
})

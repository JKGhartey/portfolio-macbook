// Run: pnpm test
import assert from "node:assert/strict"
import { test } from "node:test"

import { deviceFor, paginate, rubberband, snapPage } from "./ios.ts"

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

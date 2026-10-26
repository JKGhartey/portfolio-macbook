// Run: pnpm test
import assert from "node:assert/strict"
import { test } from "node:test"

import { MIN_HEIGHT, MIN_WIDTH, resizeFrame } from "./window-resize.ts"

const start = { width: 800, height: 500, x: 0, y: 0 }

test("the right and bottom edges grow the window in place", () => {
  assert.deepEqual(resizeFrame({ ...start, edge: "se" }, 40, 30, -100), { x: 0, y: 0, width: 840, height: 530 })
})

test("the left edge moves the offset so the right edge stays put", () => {
  assert.deepEqual(resizeFrame({ ...start, edge: "w" }, 50, 0, -100), { x: 50, y: 0, width: 750, height: 500 })
})

test("the top edge moves the offset so the bottom edge stays put", () => {
  assert.deepEqual(resizeFrame({ ...start, edge: "n" }, 0, -20, -100), { x: 0, y: -20, width: 800, height: 520 })
})

test("the top edge stops at minY", () => {
  assert.deepEqual(resizeFrame({ ...start, edge: "n" }, 0, -500, -30), { x: 0, y: -30, width: 800, height: 530 })
})

test("shrinking stops at the minimum size, and the far edge still stays put", () => {
  const nw = resizeFrame({ ...start, edge: "nw" }, 1000, 1000, -100)
  assert.equal(nw.width, MIN_WIDTH)
  assert.equal(nw.height, MIN_HEIGHT)
  assert.equal(nw.x + nw.width, start.width)
  assert.equal(nw.y + nw.height, start.height)
})

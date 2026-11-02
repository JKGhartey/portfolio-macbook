// Run: pnpm test
import assert from "node:assert/strict"
import { test } from "node:test"

import { clampFrame, coversDock, MIN_HEIGHT, MIN_WIDTH, openFrame, resizeFrame, shownFrame } from "./ipad-windows.ts"

const area = { width: 1000, height: 800 }

test("a new window opens centred, and each later one steps down and right", () => {
  const first = openFrame(area, 0)
  assert.equal(first.x + first.width / 2, area.width / 2)
  assert.ok(first.width <= area.width && first.height <= area.height)
  const second = openFrame(area, 1)
  assert.ok(second.x > first.x && second.y > first.y)
  assert.equal(second.width, first.width)
})

test("the cascade wraps before a window would run off the area", () => {
  for (let i = 0; i < 20; i++) {
    const f = openFrame(area, i)
    assert.ok(f.x + f.width <= area.width && f.y + f.height <= area.height, `window ${i} fits`)
  }
})

test("an area smaller than the minimum window gets filled", () => {
  assert.deepEqual(openFrame({ width: 300, height: 240 }, 0), { x: 0, y: 0, width: 300, height: 240 })
})

test("dragging keeps the top strip reachable", () => {
  const f = { x: 100, y: 100, width: 400, height: 300 }
  assert.equal(clampFrame({ ...f, y: -50 }, area).y, 0)
  assert.ok(clampFrame({ ...f, y: 5000 }, area).y <= area.height - 44)
  assert.ok(clampFrame({ ...f, x: -5000 }, area).x + f.width >= 80)
  assert.ok(clampFrame({ ...f, x: 5000 }, area).x <= area.width - 80)
  assert.deepEqual(clampFrame(f, area), f)
})

test("the corner grabber resizes, never below the minimum or past the area", () => {
  const start = { x: 100, y: 100, width: 400, height: 300 }
  assert.deepEqual(resizeFrame(start, 50, 40, area), { ...start, width: 450, height: 340 })
  const small = resizeFrame(start, -1000, -1000, area)
  assert.equal(small.width, MIN_WIDTH)
  assert.equal(small.height, MIN_HEIGHT)
  const big = resizeFrame(start, 5000, 5000, area)
  assert.equal(big.x + big.width, area.width)
  assert.equal(big.y + big.height, area.height)
})

test("the Dock tucks away only while a window overlaps it", () => {
  const dock = { x: 300, y: 640, width: 400, height: 160 }
  const above = { x: 100, y: 50, width: 600, height: 500 }
  assert.equal(coversDock([above], dock), false)
  assert.equal(coversDock([above, { ...above, height: 620 }], dock), true) // grown down into it
  assert.equal(coversDock([{ x: 0, y: 500, width: 290, height: 300 }], dock), false) // low, but beside it
  assert.equal(coversDock([], dock), false)
})

test("a full-screen window fills the area; a frame from a bigger screen shrinks to fit", () => {
  const f = { x: 100, y: 100, width: 400, height: 300 }
  assert.deepEqual(shownFrame(f, true, area), { x: 0, y: 0, ...area })
  assert.deepEqual(shownFrame(f, false, area), f)
  const big = shownFrame({ x: 0, y: 0, width: 1400, height: 900 }, false, area)
  assert.equal(big.width, area.width)
  assert.equal(big.height, area.height)
})

// Run: pnpm test
import assert from "node:assert/strict"
import { test } from "node:test"

import { exposeSlots } from "./expose.ts"

const overlaps = (a, b) =>
  a.left < b.left + b.width &&
  b.left < a.left + a.width &&
  a.top < b.top + b.height &&
  b.top < a.top + a.height

test("exposeSlots tiles windows without overlap, inside the screen, minimized ones in a row below", () => {
  const { open, minimized } = exposeSlots(3, 2, 1440, 900)
  assert.equal(open.length, 3)
  assert.equal(minimized.length, 2)

  const all = [...open, ...minimized]
  all.forEach((a, i) => {
    assert.ok(
      a.left >= 0 &&
        a.top >= 34 &&
        a.left + a.width <= 1440 &&
        a.top + a.height <= 900 - 90,
      `slot ${i} on screen`
    )
    all
      .slice(i + 1)
      .forEach((b) => assert.ok(!overlaps(a, b), `slot ${i} overlaps another`))
  })
  minimized.forEach((m) => open.forEach((o) => assert.ok(m.top > o.top)))

  // 3 windows: two on top, the third centred below
  assert.equal(open[0].top, open[1].top)
  assert.ok(Math.abs(open[2].left + open[2].width / 2 - 720) < 1)
})

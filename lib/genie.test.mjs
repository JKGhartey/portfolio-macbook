// Run: pnpm test
import assert from "node:assert/strict"
import { test } from "node:test"

import { genieShape, quadMatrix } from "./genie.ts"

const project = (m, x, y) => {
  const w = m[3] * x + m[7] * y + m[15]
  return [(m[0] * x + m[4] * y + m[12]) / w, (m[1] * x + m[5] * y + m[13]) / w]
}

test("quadMatrix maps the box corners onto the quad", () => {
  const quad = [
    [100, 50],
    [300, 50],
    [220, 90],
    [180, 90],
  ]
  const m = quadMatrix(400, 20, quad)
  const corners = [
    [0, 0],
    [400, 0],
    [400, 20],
    [0, 20],
  ]
  corners.forEach(([x, y], i) => {
    const [px, py] = project(m, x, y)
    assert.ok(
      Math.abs(px - quad[i][0]) < 1e-9 && Math.abs(py - quad[i][1]) < 1e-9,
      `corner ${i}`
    )
  })
})

test("genieShape starts as the window and ends as the icon", () => {
  const win = { left: 400, top: 60, right: 1200, bottom: 580 }
  const icon = { left: 700, top: 820, right: 748, bottom: 868 }

  const start = genieShape(0, win, icon)
  assert.deepEqual([start.top, start.bottom], [60, 580])
  assert.deepEqual(start.edges(580), [400, 1200])

  const end = genieShape(1, win, icon)
  assert.deepEqual([end.top, end.bottom], [820, 868])
  assert.deepEqual(end.edges(820), [700, 748])
  assert.deepEqual(end.edges(868), [700, 748])
})

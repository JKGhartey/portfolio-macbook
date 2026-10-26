// Run: pnpm test
import assert from "node:assert/strict"
import { test } from "node:test"

import { restoreOrder, restoreRemoved } from "./dock-order.ts"

test("restoreRemoved keeps only removable ids, once each", () => {
  const removable = ["notes", "cursor", "resume"]
  assert.deepEqual(
    restoreRemoved(["cursor", "projects", "cursor", "gone"], removable),
    ["cursor"]
  )
  assert.deepEqual(restoreRemoved("cursor", removable), [])
  assert.deepEqual(restoreRemoved(null, removable), [])
})

test("restoreOrder keeps a saved order, drops stale ids and appends new apps", () => {
  const ids = ["a", "b", "c", "d"]
  assert.deepEqual(restoreOrder(["c", "a", "b", "d"], ids), [
    "c",
    "a",
    "b",
    "d",
  ])
  assert.deepEqual(restoreOrder(["c", "gone", "a"], ids), ["c", "a", "b", "d"])
  assert.deepEqual(restoreOrder(["b", "b", "a"], ids), ["b", "a", "c", "d"])
  assert.deepEqual(restoreOrder(null, ids), ids)
  assert.deepEqual(restoreOrder({ a: 1 }, ids), ids)
})

// Run: pnpm test
import assert from "node:assert/strict"
import { test } from "node:test"

import { googleUrl, monthGrid, outlookUrl, slots } from "./calendar.ts"

test("month grid: six weeks from the Monday on or before the 1st", () => {
  const grid = monthGrid(2026, 9) // October 2026 starts on a Thursday
  assert.equal(grid.length, 42)
  assert.deepEqual(grid[0], { year: 2026, month: 8, day: 28 })
  assert.deepEqual(grid[3], { year: 2026, month: 9, day: 1 })
  assert.deepEqual(grid[41], { year: 2026, month: 10, day: 8 })
  // A month starting on Monday starts the grid on its 1st; the year rolls over at the end
  assert.deepEqual(monthGrid(2027, 1)[0], { year: 2027, month: 1, day: 1 })
  assert.deepEqual(monthGrid(2026, 11).at(-1), { year: 2027, month: 0, day: 10 })
})

test("slots: weekdays 9:00–16:30 UTC, at least two hours ahead", () => {
  const tue = { year: 2026, month: 9, day: 27 }
  const all = slots(tue, 0)
  assert.equal(all.length, 16)
  assert.equal(all[0].toISOString(), "2026-10-27T09:00:00.000Z")
  assert.equal(all.at(-1).toISOString(), "2026-10-27T16:30:00.000Z")
  const at = Date.parse("2026-10-27T12:10:00Z")
  assert.equal(slots(tue, at)[0].toISOString(), "2026-10-27T14:30:00.000Z")
  assert.deepEqual(slots({ year: 2026, month: 9, day: 31 }, 0), []) // Saturday
  assert.deepEqual(slots(tue, Date.parse("2026-10-28T00:00:00Z")), [])
})

test("invite links carry the times in UTC and me as the guest", () => {
  const invite = {
    title: "Intro call",
    details: "Hi & hello",
    start: new Date("2026-10-27T09:00:00Z"),
    minutes: 30,
    guest: "me@example.com",
  }
  const google = new URL(googleUrl(invite))
  assert.equal(google.searchParams.get("dates"), "20261027T090000Z/20261027T093000Z")
  assert.equal(google.searchParams.get("add"), "me@example.com")
  assert.equal(google.searchParams.get("details"), "Hi & hello")
  const outlook = new URL(outlookUrl(invite))
  assert.equal(outlook.searchParams.get("enddt"), "2026-10-27T09:30:00.000Z")
  assert.equal(outlook.searchParams.get("to"), "me@example.com")
})

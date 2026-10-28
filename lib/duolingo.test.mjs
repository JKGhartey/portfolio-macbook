// Run: pnpm test
import assert from "node:assert/strict"
import { test } from "node:test"

import { nudge, toStreak } from "./duolingo.ts"

// Trimmed from the real profile response
const profile = (streak = 2180, endDate = "2026-10-27") => ({
  users: [{ streak, streakData: { currentStreak: streak ? { endDate } : null } }],
})

test("toStreak reads the streak and whether today's lesson is done", () => {
  assert.deepEqual(toStreak(profile(), "2026-10-27"), { days: 2180, doneToday: true })
  assert.deepEqual(toStreak(profile(), "2026-10-28"), { days: 2180, doneToday: false })
})

test("toStreak keeps a broken streak as 0 rather than hiding it", () => {
  assert.deepEqual(toStreak(profile(0), "2026-10-28"), { days: 0, doneToday: false })
})

test("toStreak is null when the user isn't found", () => {
  assert.equal(toStreak({ users: [] }, "2026-10-28"), null)
})

test("nudge asks for an early lesson in the morning, any lesson later, and stops once it's done", () => {
  assert.equal(nudge({ days: 1, doneToday: false }, 8), "Early lesson?")
  assert.equal(nudge({ days: 1, doneToday: false }, 15), "Lesson time?")
  assert.equal(nudge({ days: 1, doneToday: true }, 8), "Done for today")
})

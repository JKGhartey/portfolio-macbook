// Run: pnpm test
import assert from "node:assert/strict"
import { test } from "node:test"

import { clockIn } from "./time.ts"

test("clockIn reads the wall clock in a timezone, DST included", () => {
  assert.deepEqual(clockIn("Asia/Tokyo", new Date("2026-10-26T14:05:09Z")), { hour: 23, minute: 5, second: 9 })
  assert.deepEqual(clockIn("Africa/Accra", new Date("2026-10-26T00:00:00Z")), { hour: 0, minute: 0, second: 0 })
  assert.equal(clockIn("Europe/Berlin", new Date("2026-01-15T12:00:00Z")).hour, 13)
  assert.equal(clockIn("Europe/Berlin", new Date("2026-07-15T12:00:00Z")).hour, 14)
  assert.equal(clockIn("America/New_York", new Date("2026-07-15T12:00:00Z")).hour, 8)
})

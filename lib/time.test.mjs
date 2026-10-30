// Run: pnpm test
import assert from "node:assert/strict"
import { test } from "node:test"

import { apart, clockIn } from "./time.ts"

test("clockIn reads the wall clock in a timezone, DST included", () => {
  assert.deepEqual(clockIn("Asia/Tokyo", new Date("2026-10-26T14:05:09Z")), { hour: 23, minute: 5, second: 9 })
  assert.deepEqual(clockIn("Africa/Accra", new Date("2026-10-26T00:00:00Z")), { hour: 0, minute: 0, second: 0 })
  assert.equal(clockIn("Europe/Berlin", new Date("2026-01-15T12:00:00Z")).hour, 13)
  assert.equal(clockIn("Europe/Berlin", new Date("2026-07-15T12:00:00Z")).hour, 14)
  assert.equal(clockIn("America/New_York", new Date("2026-07-15T12:00:00Z")).hour, 8)
})

test("apart says how a timezone sits against the visitor's", () => {
  const winter = new Date("2026-01-15T12:00:00Z")
  assert.equal(apart("Africa/Accra", "Africa/Accra", winter), "Same time as you")
  assert.equal(apart("Africa/Accra", "Europe/Berlin", winter), "1 hour behind you")
  assert.equal(apart("Africa/Accra", "Europe/Berlin", new Date("2026-07-15T12:00:00Z")), "2 hours behind you")
  assert.equal(apart("Africa/Accra", "America/New_York", winter), "5 hours ahead of you")
  assert.equal(apart("Africa/Accra", "Asia/Kolkata", winter), "5½ hours behind you")
  assert.equal(apart("Africa/Accra", "Asia/Kathmandu", winter), "5¾ hours behind you")
  assert.equal(apart("Asia/Kolkata", "Asia/Kathmandu", winter), "¼ hour behind you")
})

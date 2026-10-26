// Run: pnpm test
import assert from "node:assert/strict"
import { test } from "node:test"

import { formatMenuClock } from "./menu-clock.ts"

test("formatMenuClock follows the visitor's locale, like the macOS menu bar", () => {
  const date = new Date("2026-10-26T15:13:00Z")
  assert.equal(formatMenuClock(date, "en-US", "UTC"), "Mon Oct 26  3:13 PM")
  assert.equal(formatMenuClock(date, "en-GB", "UTC"), "Mon 26 Oct  15:13")
})

test("formatMenuClock shows midnight as 12 in a 12-hour locale", () => {
  assert.equal(formatMenuClock(new Date("2026-10-26T00:05:00Z"), "en-US", "UTC"), "Mon Oct 26  12:05 AM")
})

test("formatMenuClock lets System Settings override the locale's 12/24-hour choice", () => {
  const date = new Date("2026-10-26T15:13:00Z")
  assert.equal(formatMenuClock(date, "en-US", "UTC", false), "Mon Oct 26  15:13")
  assert.equal(formatMenuClock(date, "en-GB", "UTC", true), "Mon 26 Oct  3:13 pm")
})

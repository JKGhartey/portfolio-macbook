// Run: pnpm test
import assert from "node:assert/strict"
import { test } from "node:test"

import { batteryHistory, SLOTS } from "./battery-history.ts"

const cases = []
for (let seed = 1; seed <= 300; seed++) {
  for (const [level, charging] of [
    [0.27, false],
    [0.05, false],
    [1, false],
    [0.5, true],
    [0.03, true],
  ]) {
    cases.push([level, charging, seed, batteryHistory(level, charging, seed)])
  }
}

test("batteryHistory fills the day and ends at the battery's real level", () => {
  for (const [level, , , h] of cases) {
    assert.equal(h.levels.length, SLOTS)
    assert.equal(h.charging.length, SLOTS)
    assert.equal(h.levels.at(-1), level)
    assert.ok(h.levels.every((l) => l >= 0.03 && l <= 1))
  }
})

test("batteryHistory never drains steeply and never drops while plugged in", () => {
  for (const [, , seed, h] of cases) {
    h.levels.forEach((l, i) => {
      if (i === 0) return
      const change = l - h.levels[i - 1]
      if (h.charging[i])
        assert.ok(change >= -1e-9, `seed ${seed} slot ${i} fell while charging`)
      else
        assert.ok(change > -0.025, `seed ${seed} slot ${i} drained ${change}`)
    })
  }
})

test("batteryHistory reports the last finished charge and a charge in progress", () => {
  for (const [, charging, , h] of cases) {
    const { slot, level } = h.lastCharge
    assert.ok(h.charging[slot] && !h.charging[slot + 1])
    assert.equal(h.levels[slot], level)
    assert.equal(h.charging.at(-1), charging)
  }
})

test("batteryHistory draws a different day for a different seed, and the same day for the same one", () => {
  assert.deepEqual(batteryHistory(0.4, false, 7), batteryHistory(0.4, false, 7))
  assert.notDeepEqual(
    batteryHistory(0.4, false, 7).levels,
    batteryHistory(0.4, false, 8).levels
  )
  assert.ok(
    batteryHistory(0.4, false, 7).screenOn.every((h) => h >= 1.5 && h <= 8.5)
  )
})

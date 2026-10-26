// Run: pnpm test
import assert from "node:assert/strict"
import { test } from "node:test"

import { DEFAULTS, energySource, restoreSettings } from "./settings.ts"

test("restoreSettings keeps valid saved values", () => {
  const saved = {
    accent: "green",
    locale: "fr-FR",
    hour24: true,
    timeZone: "Africa/Accra",
    wallpaper: "gradient",
    dockSize: 40,
    magnification: false,
    autohide: true,
    energyBattery: "low",
    energyAdapter: "high",
  }
  assert.deepEqual(restoreSettings(saved), saved)
})

test("restoreSettings drops unknown or malformed values back to defaults", () => {
  assert.deepEqual(restoreSettings(null), DEFAULTS)
  assert.deepEqual(restoreSettings("junk"), DEFAULTS)
  assert.deepEqual(
    restoreSettings({
      accent: "teal",
      locale: "xx-XX",
      hour24: "yes",
      timeZone: "Mars/Olympus",
      wallpaper: "aurora",
      dockSize: 500,
      magnification: "on",
      autohide: 1,
      energyBattery: "turbo",
      energyAdapter: 3,
    }),
    DEFAULTS
  )
})

test("energySource is the power source in use", () => {
  assert.equal(energySource(true), "energyAdapter")
  assert.equal(energySource(false), "energyBattery")
  assert.equal(energySource(null), "energyBattery") // unknown reads as on battery
})

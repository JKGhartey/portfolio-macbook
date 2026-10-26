// Run: pnpm test
import assert from "node:assert/strict"
import { test } from "node:test"

import { fitFrame, restoreWindows } from "./window-session.ts"

test("restoreWindows keeps open, known windows in order and drops bad frames", () => {
  const frame = { left: 500, top: 80, width: 800, height: 500 }
  const saved = [
    { id: 2, app: "notes", state: "open", frame },
    { id: 1, app: "projects", state: "minimized" },
    { id: 3, app: "gone", state: "open" },
    { id: 4, app: "calendar", state: "open", frame: { left: "x" } },
    { app: "notes", state: "open" },
    null,
  ]
  const known = (w) => w.app !== "gone"
  assert.deepEqual(restoreWindows(saved, known), [
    { id: 2, app: "notes", state: "open", frame },
    { id: 4, app: "calendar", state: "open", frame: undefined },
  ])
  assert.deepEqual(restoreWindows(null, known), [])
  assert.deepEqual(restoreWindows({ id: 1 }, known), [])
})

test("fitFrame shrinks a frame to the screen and brings it back on screen", () => {
  assert.deepEqual(fitFrame({ left: 500, top: 80, width: 800, height: 500 }, 1440, 900), {
    left: 500,
    top: 80,
    width: 800,
    height: 500,
  })
  assert.deepEqual(fitFrame({ left: 1200, top: 700, width: 800, height: 500 }, 1280, 800), {
    left: 480,
    top: 300,
    width: 800,
    height: 500,
  })
  assert.deepEqual(fitFrame({ left: -50, top: 0, width: 2000, height: 1200 }, 1280, 800), {
    left: 0,
    top: 34,
    width: 1280,
    height: 766,
  })
})

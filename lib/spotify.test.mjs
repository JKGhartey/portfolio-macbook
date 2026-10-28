// Run: pnpm test
import assert from "node:assert/strict"
import { test } from "node:test"

import { toTrack } from "./spotify.ts"

const item = {
  name: "Soldier",
  artists: [{ name: "Anaïs Cardot" }, { name: "Guest" }],
  album: {
    name: "Soldier",
    images: [
      { url: "big", width: 640 },
      { url: "mid", width: 300 },
      { url: "small", width: 64 },
    ],
  },
  external_urls: { spotify: "https://open.spotify.com/track/x" },
}

test("toTrack joins artists, picks the ~300px art and keeps the playing flag", () => {
  assert.deepEqual(toTrack(item, false), {
    title: "Soldier",
    artist: "Anaïs Cardot, Guest",
    album: "Soldier",
    art: "mid",
    url: "https://open.spotify.com/track/x",
    playing: false,
  })
  assert.equal(toTrack(item, true).playing, true)
})

test("toTrack falls back to the only art, or none", () => {
  assert.equal(toTrack({ ...item, album: { name: "A", images: [{ url: "big", width: 640 }] } }, true).art, "big")
  assert.equal(toTrack({ ...item, album: { name: "A", images: [] } }, true).art, null)
})

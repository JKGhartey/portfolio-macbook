// Run: pnpm test
import assert from "node:assert/strict"
import { test } from "node:test"

import { toEpisode, toTrack } from "./spotify.ts"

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

test("toEpisode shows the episode as the title and the show as the artist, with the episode's art", () => {
  const episode = {
    name: "Ep 12: Taste",
    images: [{ url: "ep-big", width: 640 }, { url: "ep-mid", width: 300 }],
    show: { name: "Design Matters" },
    external_urls: { spotify: "https://open.spotify.com/episode/y" },
  }
  assert.deepEqual(toEpisode(episode, true), {
    title: "Ep 12: Taste",
    artist: "Design Matters",
    album: "Design Matters",
    art: "ep-mid",
    url: "https://open.spotify.com/episode/y",
    playing: true,
    podcast: true,
  })
  // Paused: kept as the last thing listened to rather than swapped for an older song
  assert.equal(toEpisode(episode, false).playing, false)
})

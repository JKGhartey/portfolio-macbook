// Run: pnpm test
import assert from "node:assert/strict"
import { test } from "node:test"

import { getTrack, toEpisode, toTrack } from "./spotify.ts"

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

test("getTrack asks Spotify at most every 30s, and backs off for as long as a 429 says", async () => {
  process.env.SPOTIFY_CLIENT_ID = "id"
  process.env.SPOTIFY_CLIENT_SECRET = "secret"
  process.env.SPOTIFY_REFRESH_TOKEN = "refresh"
  const calls = []
  let recent = () => Response.json({ items: [{ track: item }] })
  globalThis.fetch = async (url) => {
    calls.push(String(url))
    if (String(url).includes("/api/token")) return Response.json({ access_token: "a", expires_in: 3600 })
    if (String(url).includes("currently-playing")) return new Response(null, { status: 204 }) // nothing playing
    return recent()
  }
  const songs = () => calls.filter((u) => u.includes("/me/player/")).length
  const t0 = 1_000_000

  assert.equal((await getTrack(t0)).title, "Soldier")
  assert.equal(songs(), 2) // currently-playing, then recently-played
  await getTrack(t0 + 29_000)
  assert.equal(songs(), 2) // within 30s: the remembered answer, no call

  // Spotify's quota runs out: keep showing the last track, and don't ask again until Retry-After has passed
  recent = () => new Response("{}", { status: 429, headers: { "Retry-After": "600" } })
  assert.equal((await getTrack(t0 + 31_000)).title, "Soldier")
  assert.equal(songs(), 4)
  assert.equal((await getTrack(t0 + 300_000)).title, "Soldier")
  assert.equal(songs(), 4) // still backing off
  recent = () => Response.json({ items: [{ track: { ...item, name: "Next song" } }] })
  assert.equal((await getTrack(t0 + 31_000 + 600_000)).title, "Next song")
  assert.equal(songs(), 6)
})

// Server only: reads the Spotify credentials. Client code imports just the Track type.

type Track = {
  title: string
  artist: string
  album: string
  art: string | null
  url: string
  // false when it's paused or only recently played
  playing: boolean
}

type SpotifyTrack = {
  name: string
  artists: { name: string }[]
  album: { name: string; images: { url: string; width: number }[] }
  external_urls: { spotify: string }
}

function toTrack(item: SpotifyTrack, playing: boolean): Track {
  // Spotify lists art largest first; the ~300px one is plenty for a 138px tile at 2x
  const art = item.album.images.find((i) => i.width <= 300) ?? item.album.images[0]
  return {
    title: item.name,
    artist: item.artists.map((a) => a.name).join(", "),
    album: item.album.name,
    art: art?.url ?? null,
    url: item.external_urls.spotify,
    playing,
  }
}

// Without credentials the widget could only ever say "Not Playing", so the page leaves it out until they're set
const spotifyConnected = () =>
  Boolean(process.env.SPOTIFY_CLIENT_ID && process.env.SPOTIFY_CLIENT_SECRET && process.env.SPOTIFY_REFRESH_TOKEN)

// Access tokens last an hour; keep one per server instance instead of minting one per request
// ponytail: per-instance cache, so each cold start mints its own token; fine at portfolio traffic
let token: { value: string; expires: number } | null = null

async function getAccessToken() {
  const { SPOTIFY_CLIENT_ID: id, SPOTIFY_CLIENT_SECRET: secret, SPOTIFY_REFRESH_TOKEN: refresh } = process.env
  if (!id || !secret || !refresh) {
    throw new Error("Spotify isn't connected")
  }
  if (token && token.expires > Date.now()) {
    return token.value
  }

  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: refresh }),
    signal: AbortSignal.timeout(3000),
  })
  if (!res.ok) {
    throw new Error(`Spotify token: ${res.status}`)
  }
  const json = (await res.json()) as { access_token: string; expires_in: number }
  // Refresh a minute early so a token never expires mid-request
  token = { value: json.access_token, expires: Date.now() + (json.expires_in - 60) * 1000 }
  return token.value
}

async function spotifyGet(path: string, access: string) {
  return fetch(`https://api.spotify.com/v1/me/player/${path}`, {
    headers: { Authorization: `Bearer ${access}` },
    // Clients poll every 10s; this keeps it to one Spotify call per 10s however many people are looking
    next: { revalidate: 10 },
    signal: AbortSignal.timeout(3000),
  })
}

// The current track (playing or paused), else the last one played. null only when there's no history at all.
// Throws when Spotify can't be reached, so callers can keep what they last showed.
async function getTrack(): Promise<Track | null> {
  const access = await getAccessToken()

  const now = await spotifyGet("currently-playing", access)
  // 204 means nothing is loaded; podcasts and ads aren't tracks, so they fall through to the last song too
  if (now.status === 200) {
    const { is_playing, item, currently_playing_type } = (await now.json()) as {
      is_playing: boolean
      item: SpotifyTrack | null
      currently_playing_type: string
    }
    if (item && currently_playing_type === "track") {
      return toTrack(item, is_playing)
    }
  } else if (now.status !== 204) {
    throw new Error(`Spotify currently-playing: ${now.status}`)
  }

  const recent = await spotifyGet("recently-played?limit=1", access)
  if (!recent.ok) {
    throw new Error(`Spotify recently-played: ${recent.status}`)
  }
  const { items } = (await recent.json()) as { items: { track: SpotifyTrack }[] }
  return items[0] ? toTrack(items[0].track, false) : null
}

export { getTrack, spotifyConnected, toTrack }
export type { Track }

import Image from "next/image"
import { Music } from "lucide-react"

type Track = {
  title: string
  artist: string
  album: string
  art: string | null
  url: string
}

// Access tokens last an hour; keep one per server instance instead of minting one per request
// ponytail: per-instance cache, so each cold start mints its own token; fine at portfolio traffic
let token: { value: string; expires: number } | null = null

// Without credentials the widget could only ever say "Not Playing", so the page leaves it out until they're set
const spotifyConnected = () =>
  Boolean(process.env.SPOTIFY_CLIENT_ID && process.env.SPOTIFY_CLIENT_SECRET && process.env.SPOTIFY_REFRESH_TOKEN)

async function getAccessToken() {
  const {
    SPOTIFY_CLIENT_ID: id,
    SPOTIFY_CLIENT_SECRET: secret,
    SPOTIFY_REFRESH_TOKEN: refresh,
  } = process.env
  if (!id || !secret || !refresh) {
    return null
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
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: refresh,
    }),
    signal: AbortSignal.timeout(3000),
  })
  if (!res.ok) {
    return null
  }
  const json = (await res.json()) as {
    access_token: string
    expires_in: number
  }
  // Refresh a minute early so a token never expires mid-request
  token = {
    value: json.access_token,
    expires: Date.now() + (json.expires_in - 60) * 1000,
  }
  return token.value
}

type CurrentlyPlaying = {
  is_playing: boolean
  item: {
    name: string
    artists: { name: string }[]
    album: { name: string; images: { url: string; width: number }[] }
    external_urls: { spotify: string }
  } | null
}

// Only a track that is playing right now counts; paused, podcasts, ads or any failure read as "Not Playing"
async function getNowPlaying(): Promise<Track | null> {
  try {
    const access = await getAccessToken()
    if (!access) {
      return null
    }
    const res = await fetch(
      "https://api.spotify.com/v1/me/player/currently-playing",
      {
        headers: { Authorization: `Bearer ${access}` },
        next: { revalidate: 30 },
        signal: AbortSignal.timeout(3000),
      }
    )
    // 204 means nothing is playing
    if (res.status !== 200) {
      return null
    }
    const { is_playing, item } = (await res.json()) as CurrentlyPlaying
    if (!is_playing || !item) {
      return null
    }
    // Spotify lists art largest first; the ~300px one is plenty for a 138px tile at 2x
    const art =
      item.album.images.find((i) => i.width <= 300) ?? item.album.images[0]
    return {
      title: item.name,
      artist: item.artists.map((a) => a.name).join(", "),
      album: item.album.name,
      art: art?.url ?? null,
      url: item.external_urls.spotify,
    }
  } catch {
    return null
  }
}

async function SpotifyWidget() {
  const track = await getNowPlaying()

  // macOS medium widget: artwork on the left, what's playing on the right, the art blurred behind it all
  const body = (
    <>
      {track?.art && (
        <Image
          src={track.art}
          alt=""
          fill
          sizes="364px"
          className="-z-10 scale-125 object-cover blur-2xl brightness-50 saturate-150"
        />
      )}
      <span className="relative size-[138px] shrink-0 overflow-hidden rounded-xl bg-white/10 shadow-[0_4px_14px_rgb(0_0_0/0.35)]">
        {track?.art ? (
          <Image
            src={track.art}
            alt={`${track.album} cover`}
            fill
            sizes="138px"
            className="object-cover"
          />
        ) : (
          <Music
            aria-hidden
            className="absolute inset-0 m-auto size-12 text-white/40"
            strokeWidth={1.5}
          />
        )}
      </span>
      <span className="flex min-w-0 flex-1 flex-col justify-between self-stretch py-0.5">
        <span className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-[0.6875rem] font-semibold tracking-wide text-[#1ed760] uppercase">
            {track && <Equalizer />}
            {track ? "Now Playing" : "Spotify"}
          </span>
          <Image
            src="/icons/Spotify.png"
            alt=""
            width={20}
            height={20}
            className="rounded-[5px]"
          />
        </span>
        <span className="min-w-0">
          <span className="line-clamp-2 text-[0.9375rem] leading-tight font-semibold">
            {track?.title ?? "Not Playing"}
          </span>
          <span className="mt-0.5 block truncate text-[0.8125rem] text-white/70">
            {track?.artist ?? "Nothing on right now"}
          </span>
        </span>
      </span>
    </>
  )

  const card =
    "relative isolate flex h-[170px] w-[364px] items-center gap-4 overflow-hidden rounded-[22px] bg-[#181818] p-4 text-white shadow-[inset_0_0_0_1px_rgb(255_255_255/0.15),0_10px_30px_rgb(0_0_0/0.25)] select-none"

  return track ? (
    <a
      href={track.url}
      target="_blank"
      rel="noreferrer"
      aria-label={`Now playing: ${track.title} by ${track.artist}. Open in Spotify`}
      className={`${card} outline-none focus-visible:ring-2 focus-visible:ring-white/70`}
    >
      {body}
    </a>
  ) : (
    <section aria-label="Spotify: not playing" className={card}>
      {body}
    </section>
  )
}

// Three bouncing bars, still under reduced motion
function Equalizer() {
  return (
    <span aria-hidden className="flex h-2.5 items-end gap-[2px]">
      {["0s", "-0.3s", "-0.6s"].map((delay) => (
        <span
          key={delay}
          style={{ animationDelay: delay }}
          className="h-full w-[3px] origin-bottom animate-[equalizer_0.9s_ease-in-out_infinite] rounded-full bg-current motion-reduce:animate-none"
        />
      ))}
    </span>
  )
}

export { SpotifyWidget, spotifyConnected }

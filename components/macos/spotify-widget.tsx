"use client"

import { use } from "react"
import Image from "next/image"
import { Music } from "lucide-react"

import type { Track } from "@/lib/spotify"
import { useNowPlaying } from "./use-now-playing"

// The server starts the first fetch and streams it in; after that the widget polls for itself
function SpotifyWidget({ initial }: { initial: Promise<Track | null> }) {
  const track = useNowPlaying(use(initial))
  const playing = track?.playing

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
          {/* Green and moving only while something actually plays; paused or past just says when it's from */}
          <span
            className={`flex items-center gap-1.5 text-[0.6875rem] font-semibold tracking-wide uppercase ${playing ? "text-[#1ed760]" : "text-white/60"}`}
          >
            {playing && <Equalizer />}
            {track ? label(track) : "Spotify"}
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
      aria-label={`${label(track)}: ${track.title} by ${track.artist}. Open in Spotify`}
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

// A podcast reads as listening rather than playing, playing or not
function label({ playing, podcast }: Track) {
  if (podcast) {
    return playing ? "Listening to" : "Last Listened"
  }
  return playing ? "Now Playing" : "Last Played"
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

export { SpotifyWidget }

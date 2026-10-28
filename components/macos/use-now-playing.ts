import { useEffect, useState } from "react"

import type { Track } from "@/lib/spotify"

// Spotify can't push changes, so ask every 10s while the tab is visible, and straight away when it comes back.
// A failed request keeps the last track rather than blanking the widget.
function useNowPlaying(initial: Track | null) {
  const [track, setTrack] = useState(initial)

  useEffect(() => {
    const poll = () => {
      if (document.hidden) {
        return
      }
      fetch("/api/spotify")
        .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
        .then(setTrack)
        .catch(() => {})
    }
    const id = setInterval(poll, 10_000)
    document.addEventListener("visibilitychange", poll)
    return () => {
      clearInterval(id)
      document.removeEventListener("visibilitychange", poll)
    }
  }, [])

  return track
}

export { useNowPlaying }

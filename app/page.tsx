import { Suspense } from "react"

import { HomeScreen } from "@/components/ios/home-screen"
import { ClockWidget } from "@/components/macos/clock-widget"
import { Desktop } from "@/components/macos/desktop/desktop"
import { DuolingoWidget } from "@/components/macos/duolingo-widget"
import { ProfileWidget } from "@/components/macos/profile-widget"
import { ReadingWidget } from "@/components/macos/reading-widget"
import { SpotifyWidget } from "@/components/macos/spotify-widget"
import { WeatherWidget } from "@/components/macos/weather-widget"
import { getTrack, spotifyConnected } from "@/lib/spotify"

// Holds a streaming widget's place on the phone and tablet home screens, so the icons don't jump when it lands
const placeholder = <div aria-hidden className="h-[170px] rounded-[22px] bg-white/15" />

// Two small widgets side by side, like macOS pairs them. Each streams in on its own; a missing one leaves a gap, not a hole
const squares = (
  <div className="flex w-[364px] gap-4">
    <Suspense fallback={null}>
      <ReadingWidget />
    </Suspense>
    <Suspense fallback={null}>
      <DuolingoWidget />
    </Suspense>
  </div>
)

export default function Page() {
  // One fetch for both layouts; if Spotify is down the widget starts at "Not Playing" and its polling catches up
  const track = spotifyConnected() ? getTrack().catch(() => null) : null

  return (
    <main className="wallpaper min-h-svh">
      {/* Desktop widgets stack down the left, like macOS; windows and the Dock render above them. On a short screen
          the ones that would reach the Dock wrap into a second column */}
      <div className="fixed top-12 left-6 hidden max-h-[calc(100svh-7.5rem)] flex-col flex-wrap gap-4 macos:flex">
        <ProfileWidget />        {/* Streams in after the forecast loads, so the desktop never waits on the weather API */}
        <Suspense fallback={null}>
          <WeatherWidget />
        </Suspense>
        <ClockWidget />
        {track && (
          <Suspense fallback={null}>
            <SpotifyWidget initial={track} />
          </Suspense>
        )}
        {squares}
      </div>
      <Desktop />
      {/* iPhone and iPad (DESIGN.md §7). The same widgets, rendered again for its own layout; the forecast fetch is shared */}
      <HomeScreen
        widgets={{
          profile: <ProfileWidget />,
          weather: (
            <Suspense fallback={placeholder}>
              <WeatherWidget />
            </Suspense>
          ),
          clock: <ClockWidget />,
          spotify: track ? (
            <Suspense fallback={placeholder}>
              <SpotifyWidget initial={track} />
            </Suspense>
          ) : null,
          squares,
        }}
      />
    </main>
  )
}

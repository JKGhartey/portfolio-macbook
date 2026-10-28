import { Suspense } from "react"

import { HomeScreen } from "@/components/ios/home-screen"
import { ClockWidget } from "@/components/macos/clock-widget"
import { Desktop } from "@/components/macos/desktop/desktop"
import { SpotifyWidget } from "@/components/macos/spotify-widget"
import { WeatherWidget } from "@/components/macos/weather-widget"
import { getTrack, spotifyConnected } from "@/lib/spotify"

// Holds a streaming widget's place on the phone and tablet home screens, so the icons don't jump when it lands
const placeholder = <div aria-hidden className="h-[170px] rounded-[22px] bg-white/15" />

export default function Page() {
  // One fetch for both layouts; if Spotify is down the widget starts at "Not Playing" and its polling catches up
  const track = spotifyConnected() ? getTrack().catch(() => null) : null

  return (
    <main className="wallpaper min-h-svh">
      {/* Desktop widgets stack down the left, like macOS; windows and the Dock render above them */}
      <div className="fixed top-12 left-6 hidden flex-col gap-4 macos:flex">
        {/* Streams in after the forecast loads, so the desktop never waits on the weather API */}
        <Suspense fallback={null}>
          <WeatherWidget />
        </Suspense>
        <ClockWidget />
        {track && (
          <Suspense fallback={null}>
            <SpotifyWidget initial={track} />
          </Suspense>
        )}
      </div>
      <Desktop />
      {/* iPhone and iPad (DESIGN.md §7). The same widgets, rendered again for its own layout; the forecast fetch is shared */}
      <HomeScreen
        widgets={{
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
        }}
      />
    </main>
  )
}

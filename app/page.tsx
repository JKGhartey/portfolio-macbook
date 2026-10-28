import { Suspense } from "react"

import { HomeScreen } from "@/components/ios/home-screen"
import { ClockWidget } from "@/components/macos/clock-widget"
import { Desktop } from "@/components/macos/desktop/desktop"
import { SpotifyWidget, spotifyConnected } from "@/components/macos/spotify-widget"
import { WeatherWidget } from "@/components/macos/weather-widget"

// Holds a streaming widget's place on the phone and tablet home screens, so the icons don't jump when it lands
const placeholder = <div aria-hidden className="h-[170px] rounded-[22px] bg-white/15" />

export default function Page() {
  return (
    <main className="wallpaper min-h-svh">
      {/* Desktop widgets stack down the left, like macOS; windows and the Dock render above them */}
      <div className="fixed top-12 left-6 hidden flex-col gap-4 macos:flex">
        {/* Streams in after the forecast loads, so the desktop never waits on the weather API */}
        <Suspense fallback={null}>
          <WeatherWidget />
        </Suspense>
        <ClockWidget />
        {spotifyConnected() && (
          <Suspense fallback={null}>
            <SpotifyWidget />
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
          spotify: spotifyConnected() ? (
            <Suspense fallback={placeholder}>
              <SpotifyWidget />
            </Suspense>
          ) : null,
        }}
      />
    </main>
  )
}

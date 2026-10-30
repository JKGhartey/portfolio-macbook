import { Suspense } from "react"

import { HomeScreen } from "@/components/ios/home-screen"
import { ClockWidget } from "@/components/macos/clock-widget"
import { Desktop } from "@/components/macos/desktop/desktop"
import { ProfileWidget } from "@/components/macos/profile-widget"
import { SpotifyWidget } from "@/components/macos/spotify-widget"
import { getTrack, spotifyConnected } from "@/lib/spotify"

// Holds a streaming widget's place on the phone and tablet home screens, so the icons don't jump when it lands
const placeholder = <div aria-hidden className="h-[170px] rounded-[22px] bg-white/15" />

export default function Page() {
  // One fetch for both layouts; if Spotify is down the widget starts at "Not Playing" and its polling catches up
  const track = spotifyConnected() ? getTrack().catch(() => null) : null

  return (
    <main className="wallpaper min-h-svh">
      {/* Desktop widgets stack down the left, like macOS; windows and the Dock render above them. On a short screen
          the ones that would reach the Dock wrap into a second column */}
      <div className="fixed top-12 left-6 hidden max-h-[calc(100svh-7.5rem)] flex-col flex-wrap gap-4 macos:flex">
        {/* Weather, Reading and Duolingo are off the desktop so the work gets the attention; their widgets stay in
            components/macos to bring back */}
        <ProfileWidget />
        <ClockWidget />
        {track && (
          <Suspense fallback={null}>
            <SpotifyWidget initial={track} />
          </Suspense>
        )}
      </div>
      <Desktop />
      {/* iPhone and iPad (DESIGN.md §7). The same widgets, rendered again for its own layout */}
      <HomeScreen
        widgets={{
          profile: <ProfileWidget />,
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

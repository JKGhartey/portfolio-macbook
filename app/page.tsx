import { Suspense } from "react"

import { HydrateWhen } from "@/components/hydrate-when"
import { HomeScreen } from "@/components/ios/home-screen"
import { ClockWidget } from "@/components/macos/clock-widget"
import { Desktop } from "@/components/macos/desktop/desktop"
import { ProfileWidget } from "@/components/macos/profile-widget"
import { SpotifyWidget } from "@/components/macos/spotify-widget"
import { MACOS_SHELL } from "@/lib/shortcut"
import { getTrack, spotifyConnected } from "@/lib/spotify"

// Holds a streaming widget's place on the phone and tablet home screens, so the icons don't jump when it lands
// Each shell hydrates only where it shows; the other's HTML stays inert, hidden by CSS (components/hydrate-when.tsx)
const NOT_MACOS = `not all and ${MACOS_SHELL}`

const placeholder = <div aria-hidden className="h-[170px] rounded-[22px] bg-white/15" />

export default function Page() {
  // One fetch for both layouts; if Spotify is down the widget starts at "Not Playing" and its polling catches up
  const track = spotifyConnected() ? getTrack().catch(() => null) : null

  return (
    <main className="wallpaper min-h-svh">
      {/* Desktop widgets stack down the left, like macOS; windows and the Dock render above them. On a short screen
          the ones that would reach the Dock wrap into a second column */}
      <HydrateWhen query={MACOS_SHELL}>
        <div className="fixed top-12 left-6 hidden max-h-[calc(100svh-7.5rem)] flex-col flex-wrap gap-4 macos:flex">
          <ProfileWidget />
          <ClockWidget />
          {track && (
            <Suspense fallback={null}>
              <SpotifyWidget initial={track} />
            </Suspense>
          )}
        </div>
        <Desktop />
      </HydrateWhen>
      {/* iPhone and iPad (DESIGN.md §7). The same widgets, rendered again for its own layout */}
      <HydrateWhen query={NOT_MACOS}>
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
      </HydrateWhen>
    </main>
  )
}

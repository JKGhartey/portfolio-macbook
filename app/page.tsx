import { Suspense } from "react"

import { ClockWidget } from "@/components/macos/clock-widget"
import { Dock } from "@/components/macos/dock"
import { WeatherWidget } from "@/components/macos/weather-widget"

export default function Page() {
  return (
    <main className="wallpaper min-h-svh">
      {/* Desktop widgets stack down the left, like macOS */}
      <div className="fixed top-12 left-6 hidden flex-col gap-4 macos:flex">
        {/* Streams in after the forecast loads, so the desktop never waits on the weather API */}
        <Suspense fallback={null}>
          <WeatherWidget />
        </Suspense>
        <ClockWidget />
      </div>
      <Dock />
    </main>
  )
}

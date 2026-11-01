import * as React from "react"

import { useSettings } from "@/components/macos/settings"
import { currentMinute, subscribeMinute } from "@/lib/menu-clock"
import { formatOptions } from "@/lib/settings"
import { cn } from "@/lib/utils"

// Today's date, like the macOS Calendar icon, in the language and time zone from System Settings. The server
// doesn't know the visitor's date, so it draws the blank page and the browser fills it in. The Dock insets it to 84%
// of the icon; the iOS home screen passes `size-full`
function CalendarTile({ className }: { className?: string }) {
  const minute = React.useSyncExternalStore(subscribeMinute, currentMinute, () => null)
  const { locale, timeZone } = formatOptions(useSettings())
  // formatToParts: some languages add a suffix to the day ("26日"); the icon shows only the number
  const part = (type: "weekday" | "day") =>
    minute === null
      ? null
      : new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", timeZone })
          .formatToParts(new Date(minute * 60_000))
          .find((p) => p.type === type)?.value

  return (
    // cqw: the text scales with the tile while magnification resizes it
    <span
      aria-hidden
      className={cn(
        "flex size-[84%] flex-col items-center rounded-[22.37%] bg-white pt-[9%] leading-none shadow-[0_1px_1.5px_rgb(0_0_0/0.3)] select-none [container-type:size] group-active:brightness-75 group-data-menu-open:brightness-75",
        className
      )}
    >
      <span className="text-[18cqw] font-medium text-[#D9311F]">{part("weekday")}</span>
      <span className="mt-[2cqw] text-[54cqw] font-light tracking-tight text-neutral-900">{part("day")}</span>
    </span>
  )
}

export { CalendarTile }

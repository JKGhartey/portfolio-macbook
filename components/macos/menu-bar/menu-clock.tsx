import * as React from "react"

import { useSettings } from "@/components/macos/settings"
import {
  currentMinute,
  formatMenuClock,
  subscribeMinute,
} from "@/lib/menu-clock"
import { formatOptions } from "@/lib/settings"

// The visitor's own time: the server doesn't know their timezone, so it renders nothing and the browser fills it in.
// System Settings can change its language, 24-hour time and time zone
function MenuClock() {
  const minute = React.useSyncExternalStore(
    subscribeMinute,
    currentMinute,
    () => null
  )
  const { locale, timeZone, hour12 } = formatOptions(useSettings())
  return (
    <span className="px-1 tabular-nums">
      {minute === null
        ? null
        : formatMenuClock(new Date(minute * 60_000), locale, timeZone, hour12)}
    </span>
  )
}

export { MenuClock }

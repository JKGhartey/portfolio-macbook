"use client"

import * as React from "react"
import { SignalHigh, Wifi } from "lucide-react"

import { BatteryGlyph, useBattery, useSettings } from "@/components/macos/settings"
import { formatOptions } from "@/lib/settings"
import { cn } from "@/lib/utils"

function subscribeToMinutes(onTick: () => void) {
  const id = setInterval(onTick, 1000)
  return () => clearInterval(id)
}

// The clock is live and follows Settings ▸ Language & Region and Date & Time; signal and Wi-Fi are static glyphs,
// never pretend readings (DESIGN.md §7); battery is the visitor's own level where the browser shares it, else full.
// The right-hand glyphs open Control Center, like tapping where you'd swipe down
function StatusBar({
  ipad,
  className,
  onControlCenter,
}: {
  ipad: boolean
  className?: string
  onControlCenter?: () => void
}) {
  // Server snapshot is null: the server can't know the visitor's time
  const minute = React.useSyncExternalStore(
    subscribeToMinutes,
    () => Math.floor(Date.now() / 60_000),
    () => null
  )
  const { locale, timeZone, hour12 } = formatOptions(useSettings())
  const battery = useBattery()
  const now = minute === null ? null : new Date(minute * 60_000)
  // iOS shows "9:41", never "9:41 AM"
  const time = now
    ? new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", hour12, timeZone })
        .formatToParts(now)
        .filter((p) => p.type !== "dayPeriod")
        .map((p) => p.value)
        .join("")
        .trim()
    : ""
  const date = now && ipad ? new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", month: "short", timeZone }).format(now) : ""

  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-between font-semibold tabular-nums",
        ipad ? "h-8 px-5 text-[0.8125rem]" : "h-[47px] px-8 pt-1 text-[0.9375rem]",
        className
      )}
    >
      <span>
        {time}
        {date && <span className="ml-1.5">{date.replaceAll(",", "")}</span>}
      </span>
      <button
        type="button"
        aria-label="Control Center"
        onClick={onControlCenter}
        className="-my-2 -mr-2 flex items-center gap-1.5 rounded-full p-2 outline-none focus-visible:ring-2 focus-visible:ring-white/70"
      >
        <SignalHigh aria-hidden className="size-4" strokeWidth={3} />
        <Wifi aria-hidden className="size-4" strokeWidth={2.5} />
        <BatteryGlyph aria-hidden level={battery?.level} className="h-3 w-[25px]" />
      </button>
    </div>
  )
}

export { StatusBar }

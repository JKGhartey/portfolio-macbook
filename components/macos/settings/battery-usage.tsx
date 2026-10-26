"use client"

import * as React from "react"

import { Group } from "@/components/macos/settings/controls"
import { useSettings } from "@/components/macos/settings/hooks"
import { batteryHistory, SLOTS } from "@/lib/battery-history"
import { formatOptions } from "@/lib/settings"
import { cn } from "@/lib/utils"

const QUARTER_HOUR = 15 * 60_000
const DAY = 24 * 60 * 60_000
const GREEN = "bg-[#34c759] dark:bg-[#30d158]"

// Battery's usage card: the last 24 hours of battery level, or 10 days of screen time. Made up, for fun
// (lib/battery-history.ts), but it ends at the battery's real level
function BatteryUsage({
  level,
  charging,
}: {
  level: number
  charging: boolean
}) {
  const [range, setRange] = React.useState<"day" | "days">("day")
  // The chart's right edge: now, on the quarter hour, fixed while the pane is open
  const [end] = React.useState(
    () => Math.floor(Date.now() / QUARTER_HOUR) * QUARTER_HOUR
  )
  const { locale, timeZone, hour12 } = formatOptions(useSettings())
  const fmt = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { timeZone, ...options })
  // A different made-up day each time the pane opens
  const [seed] = React.useState(() => Math.floor(Math.random() * 2 ** 31))
  const history = batteryHistory(level, charging, seed)
  const screenOn = history.screenOn
  const slotStart = (i: number) => end - (SLOTS - i) * QUARTER_HOUR

  const chargedAt = slotStart(history.lastCharge.slot + 1)
  const sameDay = fmt({ dateStyle: "short" })
  const chargedDay =
    sameDay.format(chargedAt) === sameDay.format(end) ? "Today" : "Yesterday"
  // A dashed line and an hour label wherever a bar starts on the hour, every 3 hours
  const clock = fmt({ hour: "numeric", minute: "numeric", hourCycle: "h23" })
  const hourMarks = history.levels.flatMap((_, i) => {
    const parts = clock.formatToParts(slotStart(i))
    const hour = Number(parts.find((p) => p.type === "hour")?.value)
    const minute = parts.find((p) => p.type === "minute")?.value
    return minute === "00" && hour % 3 === 0
      ? [
          {
            at: i / SLOTS,
            label: fmt({ hour: "numeric", hour12 }).format(slotStart(i)),
            line: true,
          },
        ]
      : []
  })
  const average = screenOn.reduce((a, b) => a + b) / screenOn.length

  return (
    <Group>
      <div className="py-3">
        <div
          role="radiogroup"
          aria-label="Usage range"
          className="mb-3 grid grid-cols-2 rounded-lg bg-black/5 p-0.5 dark:bg-white/10"
        >
          {(
            [
              ["day", "Last 24 Hours"],
              ["days", "Last 10 Days"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={range === id}
              onClick={() => setRange(id)}
              className={cn(
                "h-7 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
                range === id && "bg-selection text-white"
              )}
            >
              {label}
            </button>
          ))}
        </div>
        {range === "day" ? (
          <>
            <p className="text-[0.9375rem]">
              Last charged to {Math.round(history.lastCharge.level * 100)}%
            </p>
            <p className="text-neutral-500 dark:text-neutral-400">
              {chargedDay},{" "}
              {fmt({ hour: "numeric", minute: "2-digit", hour12 }).format(
                chargedAt
              )}
            </p>
          </>
        ) : (
          <>
            <p className="text-[0.9375rem]">Average Screen On Usage</p>
            <p className="text-neutral-500 dark:text-neutral-400">
              {Math.floor(average)}h {Math.round((average % 1) * 60)}m a day
            </p>
          </>
        )}
      </div>
      <div className="py-3">
        <p className="mb-2 text-[0.9375rem] font-semibold">
          {range === "day" ? "Battery Level" : "Screen On Usage"}
        </p>
        {range === "day" ? (
          <UsageChart
            label="Battery level over the last 24 hours"
            bars={history.levels.map((value, i) => ({
              value,
              className: value <= 0.1 ? "bg-[#ff453a]" : GREEN,
              charging: history.charging[i],
            }))}
            marks={hourMarks}
            axis={["100%", "50%", "0%"]}
            barWidth="w-3/4"
          />
        ) : (
          <UsageChart
            label="Screen on usage over the last 10 days"
            bars={screenOn.map((hours) => ({
              value: hours / 10,
              className: "bg-[#0a84ff]",
            }))}
            marks={screenOn.map((_, d) => ({
              at: (d + 0.5) / screenOn.length,
              label: fmt({ weekday: "short" }).format(
                end - (screenOn.length - 1 - d) * DAY
              ),
            }))}
            axis={["10h", "5h", "0h"]}
            barWidth="w-[30%]"
          />
        )}
      </div>
    </Group>
  )
}

// A macOS usage chart: thin bars in a boxed, quartered grid, labels down the right, marks along the bottom. Charging bars get
// a green wash behind them and a green line under the axis
function UsageChart({
  label,
  bars,
  marks,
  axis,
  barWidth,
}: {
  label: string
  bars: { value: number; className: string; charging?: boolean }[]
  marks: { at: number; label: string; line?: boolean }[]
  axis: [string, string, string]
  barWidth: string // each bar's share of its slot, so bars stand apart like macOS's
}) {
  const muted = "text-[0.6875rem] text-neutral-500 dark:text-neutral-400"
  // [first bar, bar count] of each stretch on the charger
  const runs: [number, number][] = []
  bars.forEach((bar, i) => {
    if (!bar.charging) return
    if (bars[i - 1]?.charging) runs[runs.length - 1][1]++
    else runs.push([i, 1])
  })
  return (
    <div role="img" aria-label={label}>
      <div className="flex gap-2">
        <div className="relative h-36 flex-1 border border-black/10 dark:border-white/15">
          {[25, 50, 75].map((y) => (
            <div
              key={y}
              className="absolute inset-x-0 border-t border-black/10 dark:border-white/15"
              style={{ top: `${y}%` }}
            />
          ))}
          {marks.map(
            (m) =>
              m.line && (
                <div
                  key={m.at}
                  className="absolute inset-y-0 border-l border-dashed border-black/15 dark:border-white/20"
                  style={{ left: `${m.at * 100}%` }}
                />
              )
          )}
          <div className="absolute inset-0 flex">
            {bars.map((bar, i) => (
              <div
                key={i}
                className={cn(
                  "flex flex-1 items-end",
                  bar.charging && "bg-[#34c759]/20"
                )}
              >
                <div
                  className={cn(
                    "mx-auto rounded-t-full",
                    barWidth,
                    bar.className
                  )}
                  style={{ height: `${bar.value * 100}%` }}
                />
              </div>
            ))}
          </div>
        </div>
        <div className={cn("relative w-9", muted)}>
          {axis.map((tick, i) => (
            <span
              key={tick}
              className="absolute left-0 -translate-y-1/2"
              style={{ top: `${i * 50}%` }}
            >
              {tick}
            </span>
          ))}
        </div>
      </div>
      {/* One rounded pill per stretch on the charger */}
      <div className="relative mt-1 mr-11 h-1">
        {runs.map(([start, length]) => (
          <div
            key={start}
            className={cn("absolute inset-y-0 rounded-full", GREEN)}
            style={{
              left: `${(start / bars.length) * 100}%`,
              width: `${(length / bars.length) * 100}%`,
            }}
          />
        ))}
      </div>
      <div className={cn("relative mt-1 mr-11 h-4", muted)}>
        {marks.map((m) => (
          <span
            key={m.at}
            className="absolute -translate-x-1/2 whitespace-nowrap"
            style={{ left: `${m.at * 100}%` }}
          >
            {m.label}
          </span>
        ))}
      </div>
    </div>
  )
}

export { BatteryUsage }

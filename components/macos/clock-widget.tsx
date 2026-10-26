"use client"

import * as React from "react"
import { motion, useReducedMotion } from "motion/react"

import { useSettings } from "@/components/macos/settings"
import { formatOptions } from "@/lib/settings"
import { clockIn } from "@/lib/time"
import { cn } from "@/lib/utils"

// Mine, the visitor's ("Local", filled in from the browser), then EU and US business time
const CITIES = [
  { label: "Accra", timeZone: "Africa/Accra" },
  { label: "Local", timeZone: "" },
  { label: "Berlin", timeZone: "Europe/Berlin" },
  { label: "New York", timeZone: "America/New_York" },
]

function subscribeToSeconds(onTick: () => void) {
  const id = setInterval(onTick, 1000)
  return () => clearInterval(id)
}

function ClockWidget() {
  // Server snapshot is null: the server can't know the visitor's time, so it renders the shell and the browser fills it in
  const epochSecond = React.useSyncExternalStore(
    subscribeToSeconds,
    () => Math.floor(Date.now() / 1000),
    () => null
  )
  const now = epochSecond === null ? null : new Date(epochSecond * 1000)
  const reduceMotion = useReducedMotion()

  // System Settings' time zone, language and 24-hour time apply here too, like macOS widgets
  const settings = useSettings()
  const { locale, hour12 } = formatOptions(settings)
  const localZone = now ? settings.timeZone || Intl.DateTimeFormat().resolvedOptions().timeZone : ""

  return (
    <section
      aria-label="World clock"
      className="h-[170px] w-[364px] rounded-[22px] bg-white p-4 text-neutral-900 shadow-[inset_0_0_0_1px_rgb(0_0_0/0.06),0_10px_30px_rgb(0_0_0/0.25)] select-none dark:bg-[#2c2c2e] dark:text-white dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12),0_10px_30px_rgb(0_0_0/0.35)]"
    >
      {now && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex h-full items-center justify-between">
          {CITIES.map((city) => (
            <City
              key={city.label}
              label={city.label}
              timeZone={city.timeZone || localZone}
              now={now}
              locale={locale}
              hour12={hour12}
              showSeconds={!reduceMotion}
            />
          ))}
        </motion.div>
      )}
    </section>
  )
}

function City({
  label,
  timeZone,
  now,
  locale,
  hour12,
  showSeconds,
}: {
  label: string
  timeZone: string
  now: Date
  locale?: string
  hour12?: boolean
  showSeconds: boolean
}) {
  const { hour, minute, second } = clockIn(timeZone, now)
  const time = new Intl.DateTimeFormat(locale, { timeZone, hour: "numeric", minute: "2-digit", hour12 }).format(now)

  return (
    <div className="flex shrink-0 flex-col items-center gap-1.5">
      <Face hour={hour} minute={minute} second={showSeconds ? second : undefined} label={`${label}, ${time}`} />
      <div className="text-center leading-tight">
        <p className="text-[0.8125rem] font-semibold">{label}</p>
        <p className="text-[0.6875rem] text-neutral-500 dark:text-neutral-400">{time}</p>
      </div>
    </div>
  )
}

// Analog face in a 100-unit box. Dark between 6pm and 6am, like Apple's World Clock
function Face({ hour, minute, second, label }: { hour: number; minute: number; second?: number; label: string }) {
  const night = hour < 6 || hour >= 18
  const hand = night ? "stroke-white" : "stroke-neutral-900"

  return (
    <svg
      viewBox="0 0 100 100"
      role="img"
      aria-label={label}
      className={cn(
        "size-[72px] rounded-full",
        night
          ? "bg-[#1c1c1e] text-white shadow-[inset_0_0_0_1px_rgb(255_255_255/0.15)]"
          : "bg-white text-neutral-900 shadow-[inset_0_0_0_1px_rgb(0_0_0/0.12)]"
      )}
    >
      {Array.from({ length: 12 }, (_, i) => {
        const n = i + 1
        const angle = (n * Math.PI) / 6
        return (
          <text
            key={n}
            x={50 + 36 * Math.sin(angle)}
            y={50 - 36 * Math.cos(angle)}
            textAnchor="middle"
            dominantBaseline="central"
            className="fill-current text-[10px] font-semibold"
          >
            {n}
          </text>
        )
      })}
      <Hand angle={((hour % 12) + minute / 60) * 30} length={22} className={cn(hand, "stroke-[4.5]")} />
      <Hand angle={(minute + (second ?? 0) / 60) * 6} length={33} className={cn(hand, "stroke-[3.5]")} />
      {second !== undefined && <Hand angle={second * 6} length={36} tail={8} className="stroke-[#FF9500] stroke-[1.5]" />}
      <circle cx={50} cy={50} r={3} className={second !== undefined ? "fill-[#FF9500]" : night ? "fill-white" : "fill-neutral-900"} />
    </svg>
  )
}

function Hand({ angle, length, tail = 0, className }: { angle: number; length: number; tail?: number; className: string }) {
  return (
    <line
      x1={50}
      y1={50 + tail}
      x2={50}
      y2={50 - length}
      strokeLinecap="round"
      transform={`rotate(${angle} 50 50)`}
      className={className}
    />
  )
}

export { ClockWidget }

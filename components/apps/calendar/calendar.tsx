"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { useSettings } from "@/components/macos/settings"
import { monthGrid, slots } from "@/lib/calendar"
import { formatOptions } from "@/lib/settings"
import { cn } from "@/lib/utils"

import { DayCell } from "./day-cell"
import { sameDay, utcDay, type Booked } from "./shared"

const navButton =
  "flex size-7 items-center justify-center rounded-full bg-black/[0.05] outline-none hover:bg-black/[0.08] focus-visible:ring-2 focus-visible:ring-tint dark:bg-white/[0.08] dark:hover:bg-white/[0.12]"

// The Calendar app: a month view where a visitor books a call with me. Clicking a day I'm free opens an event
// popover like Calendar's; its buttons open the visitor's Google Calendar or Outlook with the event filled in and
// me as the guest, so saving it there sends me the invite. Days are my days (Accra, UTC); times show in the
// visitor's time zone (System Settings). Booked calls show on the grid until reload; clicking one opens it to delete.
// Trade-off: no availability check against my real calendar; add a free/busy API if double-booking happens
function Calendar() {
  const { locale, timeZone, hour12 } = formatOptions(useSettings())
  const [now] = React.useState(() => Date.now())
  const today = utcDay(new Date(now))
  const [shown, setShown] = React.useState({
    year: today.year,
    month: today.month,
  })
  const [booked, setBooked] = React.useState<Booked[]>([])

  const grid = monthGrid(shown.year, shown.month)
  const step = (by: number) => {
    const d = new Date(Date.UTC(shown.year, shown.month + by, 1))
    setShown({ year: d.getUTCFullYear(), month: d.getUTCMonth() })
  }
  const monthName = new Intl.DateTimeFormat(locale, {
    month: "long",
    timeZone: "UTC",
  }).format(Date.UTC(shown.year, shown.month))
  const weekdays = grid
    .slice(0, 7)
    .map((d) =>
      new Intl.DateTimeFormat(locale, {
        weekday: "short",
        timeZone: "UTC",
      }).format(Date.UTC(d.year, d.month, d.day))
    )
  const time = new Intl.DateTimeFormat(locale, {
    hour: "numeric",
    minute: "2-digit",
    timeZone,
    hour12,
  })

  return (
    <div className="flex h-full flex-col bg-white text-[0.75rem] dark:bg-[#1e1e1e]">
      <div className="flex shrink-0 items-center px-4 pt-3 pb-2">
        <h2 className="text-[1.75rem] leading-none">
          <span className="font-bold">{monthName}</span> {shown.year}
        </h2>
        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            aria-label="Previous month"
            onClick={() => step(-1)}
            className={navButton}
          >
            <ChevronLeft aria-hidden className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => setShown({ year: today.year, month: today.month })}
            className={cn(navButton, "w-auto px-3 text-[0.8125rem]")}
          >
            Today
          </button>
          <button
            type="button"
            aria-label="Next month"
            onClick={() => step(1)}
            className={navButton}
          >
            <ChevronRight aria-hidden className="size-4" />
          </button>
        </div>
      </div>
      <p className="shrink-0 px-4 pb-2 text-[0.8125rem] text-neutral-500 dark:text-neutral-400">
        Pick a weekday to book a call with me. I&apos;m free 9:00–17:00 in Accra
        (GMT).
      </p>
      <div className="grid shrink-0 grid-cols-7 border-b border-black/[0.07] dark:border-white/10">
        {weekdays.map((w) => (
          <div
            key={w}
            className="px-2 pb-1 text-right text-[0.875rem] text-neutral-500 dark:text-neutral-400"
          >
            {w}
          </div>
        ))}
      </div>
      <div
        role="group"
        aria-label={`${monthName} ${shown.year}`}
        className="grid min-h-0 flex-1 grid-cols-7 grid-rows-6"
      >
        {grid.map((day) => (
          <DayCell
            key={`${day.month}-${day.day}`}
            day={day}
            today={today}
            month={shown.month}
            free={slots(day, now)}
            events={booked.filter((b) => sameDay(utcDay(b.start), day))}
            locale={locale}
            time={time}
            onBook={(b) => setBooked((all) => [...all, b])}
            onDelete={(e) => setBooked((all) => all.filter((b) => b !== e))}
          />
        ))}
      </div>
    </div>
  )
}

export { Calendar }

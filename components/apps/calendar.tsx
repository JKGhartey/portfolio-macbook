"use client"

import * as React from "react"
import { Popover } from "@base-ui/react/popover"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { OWNER } from "@/components/macos/about-panel"
import { useSettings } from "@/components/macos/settings"
import { Select } from "@/components/macos/select"
import { openLink } from "@/lib/apps"
import {
  googleUrl,
  monthGrid,
  outlookUrl,
  slots,
  type Day,
  type Invite,
} from "@/lib/calendar"
import { PROFILE } from "@/lib/profile"
import { formatOptions } from "@/lib/settings"
import { cn } from "@/lib/utils"

type Booked = { title: string; start: Date; minutes: number }

const sameDay = (a: Day, b: Day) =>
  a.year === b.year && a.month === b.month && a.day === b.day
const utcDay = (d: Date): Day => ({
  year: d.getUTCFullYear(),
  month: d.getUTCMonth(),
  day: d.getUTCDate(),
})
const field = "rounded-xl bg-black/[0.04] dark:bg-white/[0.06]"

// The Calendar app: a month view where a visitor books a call with me. Clicking a day I'm free opens an event
// popover like Calendar's; its buttons open the visitor's Google Calendar or Outlook with the event filled in and
// me as the guest, so saving it there sends me the invite. Days are my days (Accra, UTC); times show in the
// visitor's time zone (System Settings). Booked calls show on the grid until reload; clicking one opens it to delete.
// ponytail: no availability check against my real calendar; add a free/busy API if double-booking happens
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
        {grid.map((day) => {
          const free = slots(day, now)
          const events = booked.filter((b) => sameDay(utcDay(b.start), day))
          const label = new Intl.DateTimeFormat(locale, {
            weekday: "long",
            day: "numeric",
            month: "long",
            timeZone: "UTC",
          }).format(Date.UTC(day.year, day.month, day.day))
          const cell = (
            <>
              <span
                className={cn(
                  "ml-auto flex size-6 items-center justify-center rounded-full text-[0.875rem]",
                  sameDay(day, today) &&
                    "bg-[#ff3b30] font-semibold text-white",
                  (day.month !== shown.month || !free.length) &&
                    !sameDay(day, today) &&
                    "text-neutral-400 dark:text-neutral-500"
                )}
              >
                {day.day}
              </span>
              {events.map((e) => (
                <EventChip
                  key={e.start.getTime()}
                  event={e}
                  label={label}
                  time={time}
                  onDelete={() =>
                    setBooked((all) => all.filter((b) => b !== e))
                  }
                />
              ))}
            </>
          )
          // The whole cell books a call; events sit above it as their own buttons (buttons can't nest)
          return (
            <div
              key={`${day.month}-${day.day}`}
              className={cn(
                "relative min-h-0 overflow-hidden border-r border-b border-black/[0.07] dark:border-white/10 [&:nth-child(7n)]:border-r-0",
                !free.length && "bg-black/[0.015] dark:bg-white/[0.015]" // weekends, past days and days with no time left
              )}
            >
              {free.length > 0 && (
                <Popover.Root>
                  <Popover.Trigger
                    aria-label={`Book a call on ${label}`}
                    className="absolute inset-0 outline-none hover:bg-black/[0.03] focus-visible:ring-2 focus-visible:ring-tint focus-visible:ring-inset data-popup-open:bg-black/[0.05] dark:hover:bg-white/[0.04] dark:data-popup-open:bg-white/[0.07]"
                  />
                  <Popover.Portal>
                    <Popover.Positioner
                      side="right"
                      align="start"
                      sideOffset={6}
                      collisionPadding={12}
                      className="z-50 outline-none"
                    >
                      <Popover.Popup className={cn(popup, "w-[320px]")}>
                        <Popover.Title className="sr-only">
                          Book a call on {label}
                        </Popover.Title>
                        <BookingForm
                          label={label}
                          free={free}
                          time={time}
                          onBooked={(b) => setBooked((all) => [...all, b])}
                        />
                      </Popover.Popup>
                    </Popover.Positioner>
                  </Popover.Portal>
                </Popover.Root>
              )}
              <div className="pointer-events-none relative flex flex-col items-start p-1">
                {cell}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

const navButton =
  "flex size-7 items-center justify-center rounded-full bg-black/[0.05] outline-none hover:bg-black/[0.08] focus-visible:ring-2 focus-visible:ring-tint dark:bg-white/[0.08] dark:hover:bg-white/[0.12]"

const popup =
  "material-popover origin-(--transform-origin) rounded-2xl p-3 text-[0.875rem] text-foreground transition-[opacity,scale] duration-150 outline-none data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:data-starting-style:scale-100"

// A booked call on the grid. Click opens it with Delete Event; Delete or Backspace removes it directly, like Calendar.
// Only removes it here: the invite in the visitor's own calendar is theirs to delete
function EventChip({
  event,
  label,
  time,
  onDelete,
}: {
  event: Booked
  label: string
  time: Intl.DateTimeFormat
  onDelete: () => void
}) {
  const end = new Date(event.start.getTime() + event.minutes * 60_000)
  return (
    <Popover.Root>
      <Popover.Trigger
        aria-label={`${event.title}, ${time.format(event.start)}`}
        aria-keyshortcuts="Delete Backspace"
        onKeyDown={(e) =>
          (e.key === "Delete" || e.key === "Backspace") && onDelete()
        }
        className="pointer-events-auto mt-0.5 flex w-full items-center gap-1 rounded-sm border-l-[3px] border-[#f5a623] pl-1 text-left outline-none hover:bg-[#f5a623]/15 focus-visible:ring-2 focus-visible:ring-tint data-popup-open:bg-[#f5a623]/25"
      >
        <span className="truncate">{event.title}</span>
        <span className="ml-auto shrink-0 text-[0.6875rem] text-neutral-500 dark:text-neutral-400">
          {time.format(event.start)}
        </span>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner
          side="right"
          align="start"
          sideOffset={6}
          collisionPadding={12}
          className="z-50 outline-none"
        >
          <Popover.Popup className={cn(popup, "flex w-[260px] flex-col gap-1")}>
            <Popover.Title className="text-[1.0625rem] font-semibold">
              {event.title}
            </Popover.Title>
            <p>
              {label}, {time.format(event.start)}–{time.format(end)}
            </p>
            <p className="text-[0.75rem] text-neutral-500 dark:text-neutral-400">
              This removes it here. If you saved the invite, delete it in your
              calendar too.
            </p>
            <Popover.Close
              onClick={onDelete}
              className="mt-2 h-8 rounded-full bg-black/[0.06] font-medium text-[#ff3b30] outline-none focus-visible:ring-2 focus-visible:ring-tint dark:bg-white/[0.1]"
            >
              Delete Event
            </Popover.Close>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}

// Calendar's new-event popover, filled in for a call with me. Mounted fresh each time the popover opens
function BookingForm({
  label,
  free,
  time,
  onBooked,
}: {
  label: string
  free: Date[]
  time: Intl.DateTimeFormat
  onBooked: (booked: Booked) => void
}) {
  const [title, setTitle] = React.useState("")
  const [notes, setNotes] = React.useState("")
  const [slot, setSlot] = React.useState(0)
  const [minutes, setMinutes] = React.useState(30)
  const start = free[slot]
  const accra = new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  })

  function book(link: (i: Invite) => string) {
    const name = title.trim() || `Call with ${OWNER.name}`
    openLink(
      link({
        title: name,
        details: [notes.trim(), `Booked from ${OWNER.name}'s portfolio.`]
          .filter(Boolean)
          .join("\n\n"),
        start,
        minutes,
        guest: PROFILE.email,
      })
    )
    onBooked({ title: name, start, minutes })
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-2">
        <span aria-hidden className="w-1 shrink-0 rounded-full bg-[#f5a623]" />
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <input
            autoFocus
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="What should we talk about?"
            aria-label="Title"
            className={cn(
              field,
              "h-11 px-3 text-[1.0625rem] font-medium outline-none placeholder:text-neutral-400"
            )}
          />
          <div className={cn(field, "flex flex-col gap-2 p-3")}>
            <span className="font-medium">{label}</span>
            <div className="flex items-center gap-2">
              <Select
                aria-label="Start time"
                value={slot}
                onChange={(event) => setSlot(Number(event.target.value))}
              >
                {free.map((s, i) => (
                  <option key={s.getTime()} value={i}>
                    {time.format(s)}
                  </option>
                ))}
              </Select>
              <Select
                aria-label="Length"
                value={minutes}
                onChange={(event) => setMinutes(Number(event.target.value))}
              >
                <option value={30}>30 min</option>
                <option value={60}>1 hour</option>
              </Select>
            </div>
            <span className="text-[0.75rem] text-neutral-500 dark:text-neutral-400">
              {accra.format(start)}–
              {accra.format(new Date(start.getTime() + minutes * 60_000))} for
              me in Accra
            </span>
          </div>
        </div>
      </div>
      <div className={cn(field, "flex h-10 items-center gap-2 px-3")}>
        <span aria-hidden className="size-2.5 rounded-full bg-[#f5a623]" />
        <span className="truncate">{PROFILE.email}</span>
        <span className="ml-auto shrink-0 text-[0.75rem] text-neutral-500 dark:text-neutral-400">
          Invitee
        </span>
      </div>
      <textarea
        value={notes}
        onChange={(event) => setNotes(event.target.value)}
        placeholder="Add notes or a link"
        aria-label="Notes"
        rows={2}
        className={cn(
          field,
          "resize-none px-3 py-2 outline-none placeholder:text-neutral-400"
        )}
      />
      <div className="flex gap-2">
        <Popover.Close
          onClick={() => book(googleUrl)}
          className="h-9 flex-1 rounded-full bg-tint font-medium text-white outline-none focus-visible:ring-2 focus-visible:ring-tint focus-visible:ring-offset-2"
        >
          Google Calendar
        </Popover.Close>
        <Popover.Close
          onClick={() => book(outlookUrl)}
          className="h-9 flex-1 rounded-full bg-black/[0.06] font-medium outline-none focus-visible:ring-2 focus-visible:ring-tint dark:bg-white/[0.1]"
        >
          Outlook
        </Popover.Close>
      </div>
      <p className="text-center text-[0.75rem] text-neutral-500 dark:text-neutral-400">
        Opens your calendar with the invite filled in. Save it there and
        I&apos;ll get it.
      </p>
    </div>
  )
}

export { Calendar }

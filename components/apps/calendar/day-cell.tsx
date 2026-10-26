import { Popover } from "@base-ui/react/popover"

import type { Day } from "@/lib/calendar"
import { cn } from "@/lib/utils"

import { BookingForm } from "./booking-form"
import { EventChip } from "./event-chip"
import { popup, sameDay, type Booked } from "./shared"

// One day on the month grid: its number (red circle for today, grey outside the month or with no time free), its
// booked calls, and, on a day with `free` slots, the booking popover the whole cell opens
function DayCell({
  day,
  today,
  month,
  free,
  events,
  locale,
  time,
  onBook,
  onDelete,
}: {
  day: Day
  today: Day
  month: number // the month shown
  free: Date[]
  events: Booked[]
  locale: string | undefined // the visitor's language, from System Settings; undefined is the browser's
  time: Intl.DateTimeFormat
  onBook: (booked: Booked) => void
  onDelete: (booked: Booked) => void
}) {
  const label = new Intl.DateTimeFormat(locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(Date.UTC(day.year, day.month, day.day))

  // The whole cell books a call; events sit above it as their own buttons (buttons can't nest)
  return (
    <div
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
                <BookingForm label={label} free={free} time={time} onBooked={onBook} />
              </Popover.Popup>
            </Popover.Positioner>
          </Popover.Portal>
        </Popover.Root>
      )}
      <div className="pointer-events-none relative flex flex-col items-start p-1">
        <span
          className={cn(
            "ml-auto flex size-6 items-center justify-center rounded-full text-[0.875rem]",
            sameDay(day, today) &&
              "bg-[#ff3b30] font-semibold text-white",
            (day.month !== month || !free.length) &&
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
            onDelete={() => onDelete(e)}
          />
        ))}
      </div>
    </div>
  )
}

export { DayCell }

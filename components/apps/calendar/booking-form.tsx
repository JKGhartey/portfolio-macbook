import * as React from "react"
import { Popover } from "@base-ui/react/popover"

import { OWNER } from "@/components/macos/about-panel"
import { Select } from "@/components/macos/select"
import { openLink } from "@/lib/apps"
import { googleUrl, outlookUrl, type Invite } from "@/lib/calendar"
import { PROFILE } from "@/lib/profile"
import { cn } from "@/lib/utils"

import { field, type Booked } from "./shared"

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

export { BookingForm }

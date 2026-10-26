import { Popover } from "@base-ui/react/popover"

import { cn } from "@/lib/utils"

import { popup, type Booked } from "./shared"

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

export { EventChip }

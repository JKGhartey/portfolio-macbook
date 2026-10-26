import type { Day } from "@/lib/calendar"

// A call booked from the grid, kept until reload
type Booked = { title: string; start: Date; minutes: number }

const sameDay = (a: Day, b: Day) =>
  a.year === b.year && a.month === b.month && a.day === b.day
const utcDay = (d: Date): Day => ({
  year: d.getUTCFullYear(),
  month: d.getUTCMonth(),
  day: d.getUTCDate(),
})

const field = "rounded-xl bg-black/[0.04] dark:bg-white/[0.06]"
const popup =
  "material-popover origin-(--transform-origin) rounded-2xl p-3 text-[0.875rem] text-foreground transition-[opacity,scale] duration-150 outline-none data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:data-starting-style:scale-100"

export { field, popup, sameDay, utcDay, type Booked }

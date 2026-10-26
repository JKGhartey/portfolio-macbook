// The Calendar app's booking: which days and times a visitor can book a call, and the links that put the invite in
// their own calendar with me as the guest. No server: saving the event there is what sends me the invite

// My hours, as UTC minutes. Accra is UTC+0 all year, so these are Accra times too
const OPEN = 9 * 60
const CLOSE = 17 * 60
const STEP = 30
// A call needs this much notice
const NOTICE = 2 * 60 * 60_000

type Day = { year: number; month: number; day: number } // month 0–11

// Six weeks from the Monday on or before the 1st, like Calendar's month view
function monthGrid(year: number, month: number): Day[] {
  const first = new Date(Date.UTC(year, month, 1))
  const back = (first.getUTCDay() + 6) % 7 // days since Monday
  return Array.from({ length: 42 }, (_, i) => {
    const d = new Date(Date.UTC(year, month, 1 - back + i))
    return { year: d.getUTCFullYear(), month: d.getUTCMonth(), day: d.getUTCDate() }
  })
}

// Start times I can take a call on that day (weekdays, my hours, far enough ahead of `now`)
function slots(day: Day, now: number): Date[] {
  const date = new Date(Date.UTC(day.year, day.month, day.day))
  const weekday = date.getUTCDay()
  if (weekday === 0 || weekday === 6) {
    return []
  }
  const out: Date[] = []
  for (let m = OPEN; m < CLOSE; m += STEP) {
    const start = new Date(date.getTime() + m * 60_000)
    if (start.getTime() >= now + NOTICE) {
      out.push(start)
    }
  }
  return out
}

type Invite = { title: string; details: string; start: Date; minutes: number; guest: string }

const end = (i: Invite) => new Date(i.start.getTime() + i.minutes * 60_000)
// 2026-10-27T09:00:00.000Z → 20261027T090000Z, Google's format
const compact = (d: Date) => d.toISOString().replace(/[-:]|\.\d{3}/g, "")

function googleUrl(i: Invite) {
  const q = new URLSearchParams({
    action: "TEMPLATE",
    text: i.title,
    dates: `${compact(i.start)}/${compact(end(i))}`,
    details: i.details,
    add: i.guest,
  })
  return `https://calendar.google.com/calendar/render?${q}`
}

function outlookUrl(i: Invite) {
  const q = new URLSearchParams({
    path: "/calendar/action/compose",
    rru: "addevent",
    subject: i.title,
    startdt: i.start.toISOString(),
    enddt: end(i).toISOString(),
    body: i.details,
    to: i.guest,
  })
  return `https://outlook.live.com/calendar/0/deeplink/compose?${q}`
}

export { googleUrl, monthGrid, outlookUrl, slots, type Day, type Invite }

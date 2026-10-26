// The menu bar clock, in the visitor's locale like macOS: "Mon Oct 26  3:13 PM" in the US, "Mon 26 Oct  15:13" in the UK
// hour12 overrides the locale (System Settings ▸ Date & Time ▸ 24-hour time); undefined keeps the locale's own
function formatMenuClock(
  date: Date,
  locale?: string,
  timeZone?: string,
  hour12?: boolean
) {
  // macOS shows no commas ("Mon, Oct 26" → "Mon Oct 26") and plain spaces (Intl puts a narrow no-break space before AM/PM)
  const text = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(locale, { ...options, timeZone })
      .formatToParts(date)
      .map((part) =>
        part.type === "literal" ? part.value.replace(/,/g, " ") : part.value
      )
      .join("")
      .replace(/\s+/g, " ")
      .trim()

  return `${text({ weekday: "short", month: "short", day: "numeric" })}  ${text({ hour: "numeric", minute: "2-digit", hour12 })}`
}

// Ticks on each minute boundary; the menu bar clock and the Dock's Calendar icon redraw on it
function subscribeMinute(onChange: () => void) {
  let id: ReturnType<typeof setTimeout>
  const schedule = () => {
    id = setTimeout(
      () => {
        onChange()
        schedule()
      },
      60_000 - (Date.now() % 60_000)
    )
  }
  schedule()
  return () => clearTimeout(id)
}
const currentMinute = () => Math.floor(Date.now() / 60_000)

export { currentMinute, formatMenuClock, subscribeMinute }

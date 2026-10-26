// Wall-clock hour/minute/second in a timezone
function clockIn(timeZone: string, date: Date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
  }).formatToParts(date)
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value)
  return { hour: get("hour"), minute: get("minute"), second: get("second") }
}

export { clockIn }

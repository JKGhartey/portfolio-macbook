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

// A timezone's UTC offset in minutes at that moment ("GMT+05:30" → 330, "GMT" → 0)
function offsetMinutes(timeZone: string, date: Date) {
  const name = new Intl.DateTimeFormat("en-US", { timeZone, timeZoneName: "longOffset" })
    .formatToParts(date)
    .find((p) => p.type === "timeZoneName")?.value
  const [, sign, h, m] = name?.match(/([+-])(\d\d):(\d\d)/) ?? []
  return sign ? (sign === "-" ? -1 : 1) * (Number(h) * 60 + Number(m)) : 0
}

// How `timeZone` sits against the visitor's: "Same time as you", "1 hour ahead of you", "5½ hours behind you".
// Real offsets are whole quarter hours, so the fraction is always ¼, ½ or ¾
function apart(timeZone: string, yours: string, date: Date) {
  const diff = (offsetMinutes(timeZone, date) - offsetMinutes(yours, date)) / 60
  if (diff === 0) return "Same time as you"
  const hours = Math.abs(diff)
  const whole = Math.floor(hours)
  const amount = `${whole || ""}${{ 0.25: "¼", 0.5: "½", 0.75: "¾" }[hours - whole] ?? ""}`
  return `${amount} ${hours > 1 ? "hours" : "hour"} ${diff > 0 ? "ahead of" : "behind"} you`
}

export { apart, clockIn }

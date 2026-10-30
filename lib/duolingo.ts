// The Duolingo streak widget's data. Duolingo has no official API; this is the public profile endpoint its own app
// uses, which needs no login. If it ever changes, getStreak returns null and the widget hides.

const USERNAME = "JRommy"
const profileUrl = `https://www.duolingo.com/profile/${USERNAME}`
// Jerome's timezone: "today" for the streak, and the time of day for the nudge
const TIME_ZONE = "Africa/Accra"

type Streak = { days: number; doneToday: boolean }

type Profile = {
  users: { streak: number; streakData: { currentStreak: { endDate: string } | null } }[]
}

// The streak's endDate is the last day a lesson extended it, so it's today once today's lesson is done
function toStreak(profile: Profile, today: string): Streak | null {
  const user = profile.users[0]
  if (!user) {
    return null
  }
  return { days: user.streak, doneToday: user.streakData.currentStreak?.endDate === today }
}

// Duo's pose: half asleep in the sky, or dabbing angrily on red once the streak is at risk
type Pose = "sleepy" | "angry"

// The hour the widget turns red if the lesson isn't done: 9pm, Jerome's pick
const AT_RISK_HOUR = 21

// The line under the number and Duo's pose, like Duolingo's own widget
function nudge({ doneToday }: Streak, hour: number): { line: string; pose: Pose } {
  if (doneToday) {
    return { line: "Done for today", pose: "sleepy" }
  }
  if (hour >= AT_RISK_HOUR) {
    return { line: "Save your streak!", pose: "angry" }
  }
  return { line: hour < 12 ? "Early lesson?" : "Lesson time?", pose: "sleepy" }
}

async function getStreak(): Promise<Streak | null> {
  const url = new URL("https://www.duolingo.com/2017-06-30/users")
  url.search = new URLSearchParams({
    username: USERNAME,
    fields: "users{streak,streakData{currentStreak{endDate}}}",
  }).toString()
  try {
    // 15 minutes: the nudge should notice a finished lesson the same morning
    const res = await fetch(url, { next: { revalidate: 900 }, signal: AbortSignal.timeout(3000) })
    // en-CA formats as YYYY-MM-DD, the same shape as Duolingo's endDate
    const today = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(new Date())
    return res.ok ? toStreak((await res.json()) as Profile, today) : null
  } catch {
    return null
  }
}

export { getStreak, nudge, profileUrl, TIME_ZONE, toStreak }
export type { Pose, Streak }

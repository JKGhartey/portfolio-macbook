// Battery ▸ the usage charts. Browsers keep no battery history, so it's made up, for fun: a different day for each
// seed (stretches of use, a charge or two, a battery sitting at full), always ending at the battery's real level now

const SLOTS = 96 // one bar per 15 minutes

// Drain per 15 minutes: idle, light, busy and heavy use (0.8% to 6% an hour)
const RATES = [0.002, 0.005, 0.009, 0.015]

const clamp = (level: number) => Math.min(1, Math.max(0.03, level))

// mulberry32: a tiny seeded generator, so one seed always draws the same day
function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Each 15-minute slot's level at its end (oldest first), whether it was plugged in, the last finished charge, and
// hours of screen time for each of the last 10 days.
// Built backwards from now, so it ends exactly at the real level: going back in time, use puts charge back and
// charging takes it away. Running back into a full battery reads, forwards, as sitting at 100% after a charge
function batteryHistory(level: number, chargingNow: boolean, seed: number) {
  const rand = random(seed)
  const between = (a: number, b: number) => a + (b - a) * rand()
  const slots = (a: number, b: number) => Math.round(between(a, b))
  const levels: number[] = [] // newest first while building
  const charging: boolean[] = []
  let l = level

  // n slots unplugged, in stretches of one kind of use. With `rise`, the drains are stretched to add up to it,
  // blended toward their average so no slot loses more than 2%
  const unplugged = (n: number, rise?: number) => {
    let drains: number[] = []
    while (drains.length < n) {
      const rate = RATES[Math.floor(rand() * RATES.length)]
      for (let k = slots(2, 8); k > 0 && drains.length < n; k--) {
        drains.push(rate * between(0.7, 1.3))
      }
    }
    if (rise !== undefined) {
      const total = drains.reduce((a, b) => a + b, 0)
      const average = rise / n
      const scaled = drains.map((d) => (d * rise) / total)
      const steepest = Math.max(...scaled)
      const keep = steepest > 0.02 ? (0.02 - average) / (steepest - average) : 1
      drains = scaled.map((d) => average + (d - average) * keep)
    }
    for (const d of drains) {
      levels.push(l)
      charging.push(false)
      l = clamp(l + d)
    }
  }
  // Up to n slots plugged in, charging ~8–13% per 15 minutes; near full it may have sat there, still plugged in.
  // It ends (going back: begins) before it would start from under 5%
  const charge = (n: number) => {
    const rate = between(0.08, 0.13)
    const hold = l >= 0.8 ? slots(0, n - 2) : 0
    for (let k = 0; k < n && (k === 0 || l >= 0.05); k++) {
      levels.push(l)
      charging.push(true)
      if (k >= hold) l = clamp(l - rate)
    }
  }

  // Newest first: [charging now?] [unplugged since the last charge] [last charge] [unplugged] [earlier charge?] [unplugged]
  if (chargingNow) charge(4)
  const charged = Math.min(1, Math.max(l + 0.05, between(0.55, 1))) // what the last charge reached
  const tail = Math.min(
    50,
    Math.max(6, Math.round((charged - l) / between(0.004, 0.01)))
  )
  unplugged(tail, charged - l)
  const lastSlot = SLOTS - 1 - levels.length
  charge(slots(3, 8))
  // The stretch before it: a random drop at an easy pace, so the earlier charge sometimes reached full
  const room = SLOTS - levels.length - 4
  const middle = Math.min(room, slots(10, 60))
  unplugged(middle, Math.min(between(0.1, 0.9), middle * 0.012))
  if (rand() < 0.7) charge(Math.min(SLOTS - levels.length, slots(4, 12)))
  unplugged(SLOTS - levels.length)

  levels.reverse()
  charging.reverse()
  return {
    levels,
    charging,
    lastCharge: { slot: lastSlot, level: levels[lastSlot] },
    screenOn: Array.from(
      { length: 10 },
      () => Math.round(between(1.5, 8.5) * 10) / 10
    ),
  }
}

export { batteryHistory, SLOTS }

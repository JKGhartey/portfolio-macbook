import Image from "next/image"

import { getStreak, nudge, profileUrl, TIME_ZONE } from "@/lib/duolingo"
import { clockIn } from "@/lib/time"
import { smallWidget } from "@/components/macos/reading-widget"

// Small widget beside the book, after Duolingo's own: sky gradient, the streak and a nudge, Duo peeking in
async function DuolingoWidget() {
  const streak = await getStreak()
  // Duolingo's unofficial endpoint failed: leave the book on its own rather than show a guess
  if (!streak) {
    return null
  }
  const line = nudge(streak, clockIn(TIME_ZONE, new Date()).hour)

  return (
    <a
      href={profileUrl}
      target="_blank"
      rel="noreferrer"
      aria-label={`Duolingo: ${streak.days} day streak. ${line}`}
      className={`${smallWidget} flex-col items-center bg-[linear-gradient(180deg,#5490e3,#94baea)] pt-6 text-[#e0ebfa]`}
    >
      <span className="flex items-center gap-1">
        {/* Duolingo's streak flame: rounded, with a drop cut out of it in the sky colour */}
        <svg aria-hidden viewBox="0 0 24 24" className="size-7">
          <path d="M12 2c.6 3.2 2.6 5 4.4 7C18 10.8 19 12.8 19 15a7 7 0 0 1-14 0c0-2.6 1.4-4.4 2.8-5.8.4 1.6 1.2 2.6 2.2 3C9.6 9 10.6 5.4 12 2Z" fill="currentColor" />
          <path d="M12 13c1.5 1.8 2.4 3 2.4 4.3a2.4 2.4 0 0 1-4.8 0c0-1.3.9-2.5 2.4-4.3Z" fill="#5f98e4" />
        </svg>
        <span className="text-[1.75rem] leading-none font-extrabold">{streak.days}</span>
      </span>
      <span className="mt-2 text-[0.9375rem] font-medium">{line}</span>
      {/* Cut from a screenshot of the real widget, sky keyed out; sized to the card the way it sits in Duolingo's */}
      <Image src="/widgets/duo.png" alt="" width={132} height={94} className="absolute right-0 bottom-0" />
    </a>
  )
}

export { DuolingoWidget }

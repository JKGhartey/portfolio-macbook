import Image from "next/image"

import { getStreak, nudge, profileUrl, TIME_ZONE, type Pose } from "@/lib/duolingo"
import { clockIn } from "@/lib/time"
import { smallWidget } from "@/components/macos/reading-widget"

// Each pose's card, after Duolingo's own: the gradient, the flame's cut-out in the gradient's colour, and Duo cut from a
// screenshot of the real widget with its background keyed out, sized to the card the way it sits in Duolingo's, clear of the
// caption. The text colour needs "!" to beat smallWidget's text-white
const looks: Record<Pose, { card: string; drop: string; duo: { src: string; width: number; height: number; side: string } }> = {
  sleepy: {
    card: "bg-[linear-gradient(180deg,#5490e3,#94baea)] text-[#e0ebfa]!",
    drop: "#5f98e4",
    duo: { src: "/widgets/duo.png", width: 132, height: 94, side: "right-0" },
  },
  angry: {
    card: "bg-[linear-gradient(180deg,#761f14,#5c150b_26%,#360b04)] text-[#decfcd]!",
    drop: "#5f150b",
    duo: { src: "/widgets/duo-angry.png", width: 144, height: 89, side: "left-0" },
  },
}

// Small widget beside the book: the streak and a nudge, Duo peeking in
async function DuolingoWidget() {
  const streak = await getStreak()
  // Duolingo's unofficial endpoint failed: leave the book on its own rather than show a guess
  if (!streak) {
    return null
  }
  const { line, pose } = nudge(streak, clockIn(TIME_ZONE, new Date()).hour)
  const { card, drop, duo } = looks[pose]

  return (
    <a
      href={profileUrl}
      target="_blank"
      rel="noreferrer"
      aria-label={`Duolingo: ${streak.days} day streak. ${line}`}
      className={`${smallWidget} flex-col items-center pt-6 ${card}`}
    >
      <span className="flex items-center gap-1">
        {/* Duolingo's streak flame: rounded, with a drop cut out of it */}
        <svg aria-hidden viewBox="0 0 24 24" className="size-7">
          <path d="M12 2c.6 3.2 2.6 5 4.4 7C18 10.8 19 12.8 19 15a7 7 0 0 1-14 0c0-2.6 1.4-4.4 2.8-5.8.4 1.6 1.2 2.6 2.2 3C9.6 9 10.6 5.4 12 2Z" fill="currentColor" />
          <path d="M12 13c1.5 1.8 2.4 3 2.4 4.3a2.4 2.4 0 0 1-4.8 0c0-1.3.9-2.5 2.4-4.3Z" fill={drop} />
          {/* At risk: a red alert badge on the flame's corner */}
          {pose === "angry" && (
            <g>
              <circle cx="18" cy="18" r="5.5" fill="#ec5a53" stroke="#fff" strokeWidth="1.2" />
              <path d="M18 15v3.4" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" />
              <circle cx="18" cy="20.6" r=".9" fill="#fff" />
            </g>
          )}
        </svg>
        <span className="text-[1.75rem] leading-none font-extrabold">{streak.days}</span>
      </span>
      <span className="mt-2 text-[0.9375rem] font-medium">{line}</span>
      <Image src={duo.src} alt="" width={duo.width} height={duo.height} className={`absolute bottom-0 ${duo.side}`} />
    </a>
  )
}

export { DuolingoWidget }

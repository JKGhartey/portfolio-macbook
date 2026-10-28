"use client"

import Image from "next/image"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { cn } from "@/lib/utils"

import { useCarousel } from "./use-carousel"

// BalliQ, the Flutter app from the case study, mirrored from "my phone": its real screens to swipe through, and the
// store buttons that would install it. The live app is too heavy to embed (DESIGN.md §3)
const SCREENS = [
  { src: "/iphone-mirroring/balliq-home.webp", alt: "BalliQ home: last score, hints and rank, then Pick your match" },
  { src: "/iphone-mirroring/balliq-speed.webp", alt: "Speed mode: a countdown ring over a two-by-two answer grid" },
  { src: "/iphone-mirroring/balliq-survival.webp", alt: "Survival mode: a correct answer turns green" },
  { src: "/iphone-mirroring/balliq-level-map.webp", alt: "The level map, laid out like players on a football pitch" },
  { src: "/iphone-mirroring/balliq-leaderboard.webp", alt: "The weekly leaderboard podium" },
  { src: "/iphone-mirroring/balliq-trophies.webp", alt: "The trophy cabinet, 5 of 30 trophies won" },
  { src: "/iphone-mirroring/balliq-dark.webp", alt: "Home in the warm dark theme" },
  { src: "/iphone-mirroring/balliq-french.webp", alt: "Home in French" },
]

const STORES = [
  { label: "App Store", kicker: "Download on the", href: "https://apps.apple.com/us/app/balliq/id6798430369" },
  { label: "Google Play", kicker: "Get it on", href: "https://play.google.com/store/apps/details?id=com.balliqgame.balliq" },
]

const ARROW =
  "flex size-8 items-center justify-center rounded-full bg-black/[0.06] outline-none hover:bg-black/[0.1] focus-visible:ring-2 focus-visible:ring-tint disabled:opacity-30 dark:bg-white/[0.1] dark:hover:bg-white/[0.15]"

function IphoneMirroring() {
  const { ref, index, onScroll, go, step } = useCarousel(SCREENS.length)

  return (
    <div className="flex flex-col items-center gap-4 px-6 pt-5 pb-6">
      <div className="flex items-center gap-3">
        <button type="button" aria-label="Previous screen" disabled={index === 0} onClick={() => step(-1)} className={ARROW}>
          <ChevronLeft aria-hidden className="size-4" />
        </button>
        {/* The phone: a black bezel round the screen. No Dynamic Island: the screens (from the web build) have no
            status bar, so it would sit on their titles */}
        <div className="w-[270px] rounded-[46px] bg-black p-[9px] shadow-[0_0_0_1px_rgb(255_255_255/0.08),0_14px_40px_rgb(0_0_0/0.35)]">
          <ul
            ref={ref}
            onScroll={onScroll}
            aria-label="BalliQ screens"
            className="flex aspect-[1170/2532] snap-x snap-mandatory overflow-x-auto overflow-y-hidden rounded-[37px] [scrollbar-width:none]"
          >
            {SCREENS.map((s, i) => (
              <li key={s.src} className="relative w-full shrink-0 snap-center" aria-hidden={i !== index}>
                <Image src={s.src} alt={s.alt} fill sizes="252px" draggable={false} className="object-cover" />
              </li>
            ))}
          </ul>
        </div>
        <button
          type="button"
          aria-label="Next screen"
          disabled={index === SCREENS.length - 1}
          onClick={() => step(1)}
          className={ARROW}
        >
          <ChevronRight aria-hidden className="size-4" />
        </button>
      </div>

      <div className="flex gap-1.5">
        {SCREENS.map((s, i) => (
          <button
            key={s.src}
            type="button"
            aria-label={`Screen ${i + 1} of ${SCREENS.length}`}
            aria-current={i === index}
            onClick={() => go(i)}
            className={cn(
              "size-2 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-tint",
              i === index ? "bg-neutral-800 dark:bg-neutral-100" : "bg-neutral-300 dark:bg-neutral-600"
            )}
          />
        ))}
      </div>

      <p className="text-center text-[0.8125rem] text-neutral-500 dark:text-neutral-400">
        BalliQ, a football trivia game I built in Flutter
      </p>
      <div className="flex gap-2">
        {STORES.map((s) => (
          <a
            key={s.label}
            href={s.href}
            target="_blank"
            rel="noreferrer"
            className="flex h-11 flex-col justify-center rounded-lg bg-black px-3.5 leading-tight text-white outline-none hover:bg-neutral-800 focus-visible:ring-2 focus-visible:ring-tint dark:bg-white dark:text-black dark:hover:bg-neutral-200"
          >
            <span className="text-[0.625rem]">{s.kicker}</span>
            <span className="text-[0.9375rem] font-semibold">{s.label}</span>
          </a>
        ))}
      </div>
    </div>
  )
}

export { IphoneMirroring }

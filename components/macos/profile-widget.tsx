"use client"

import Image from "next/image"
import { ArrowRight } from "lucide-react"

import { OWNER, PROFILE } from "@/lib/profile"

// The name card's buttons ask whichever shell is showing to open something: the best work (lib/tour.ts BEST_WORK),
// every project (Case Studies), Contact or the resume. The Desktop and the home screen each listen for it. The button's rect lets the phone grow
// the app out of it
const OPEN_FROM_CARD = "open-from-name-card"
type CardOpen = { open: "work" | "projects" | "contact" | "resume"; rect: DOMRect }

function openFromCard(open: CardOpen["open"], button: HTMLElement) {
  window.dispatchEvent(new CustomEvent<CardOpen>(OPEN_FROM_CARD, { detail: { open, rect: button.getBoundingClientRect() } }))
}

const grey =
  "flex items-center rounded-full bg-black/[0.06] font-semibold outline-none hover:bg-black/[0.1] focus-visible:ring-2 focus-visible:ring-tint/60 focus-visible:ring-offset-2 dark:bg-white/[0.12] dark:hover:bg-white/[0.18]"
const secondary = `${grey} h-8 px-3.5 text-[0.8125rem]`
// Contact rides on the name's line: the card's height is fixed (it's a two-row tile on the phones). The CV stays
// full size in the bottom row, beside the work, since it's what a recruiter came for
const small = `${grey} h-6 px-2 text-[0.75rem]`

// Who this is, first in the widget column: the widgets alone don't say whose Mac it is, where the work is, or how to
// reach me
function ProfileWidget() {
  return (
    <section
      aria-label="About me"
      className="flex h-[170px] w-[364px] flex-col justify-between rounded-[22px] bg-white p-4 text-neutral-900 shadow-[inset_0_0_0_1px_rgb(0_0_0/0.06),0_10px_30px_rgb(0_0_0/0.25)] select-none dark:bg-[#2c2c2e] dark:text-white dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.12),0_10px_30px_rgb(0_0_0/0.35)]"
    >
      <div className="flex items-center gap-3">
        <Image
          src={PROFILE.avatar}
          alt=""
          width={48}
          height={48}
          className="size-12 shrink-0 rounded-full bg-neutral-100 object-cover shadow-[0_0_0_0.5px_rgb(0_0_0/0.15)] dark:bg-neutral-700"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-1.5">
            <h1 className="truncate text-[1.25rem] leading-tight font-bold tracking-[-0.01em]">{OWNER.name}</h1>
            <button type="button" onClick={(e) => openFromCard("contact", e.currentTarget)} className={`${small} shrink-0`}>
              Contact
            </button>
          </div>
          <p className="truncate text-[0.8125rem] text-neutral-500 dark:text-neutral-400">
            {OWNER.role} · {PROFILE.location.split(",")[0]}
          </p>
        </div>
      </div>
      <p className="line-clamp-2 text-[0.9375rem] leading-snug font-medium">{PROFILE.pitch}</p>
      <div className="flex gap-1.5">
        <button
          type="button"
          onClick={(e) => openFromCard("work", e.currentTarget)}
          className="flex h-8 items-center gap-1.5 rounded-full bg-selection px-3.5 text-[0.8125rem] font-semibold text-white outline-none hover:brightness-110 focus-visible:ring-2 focus-visible:ring-tint/60 focus-visible:ring-offset-2"
        >
          See my best work
          <ArrowRight aria-hidden className="size-3.5" strokeWidth={2.5} />
        </button>
        <button type="button" onClick={(e) => openFromCard("projects", e.currentTarget)} className={secondary}>
          All projects
        </button>
        <button type="button" onClick={(e) => openFromCard("resume", e.currentTarget)} className={secondary}>
          CV
        </button>
      </div>
    </section>
  )
}

export { OPEN_FROM_CARD, openFromCard, ProfileWidget, type CardOpen }

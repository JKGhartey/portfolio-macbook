"use client"

import Image from "next/image"
import { ArrowRight } from "lucide-react"

import { OWNER, PROFILE } from "@/lib/profile"

// The name card's button asks whichever shell is showing to open the best work (lib/tour.ts BEST_WORK); the Desktop and
// the home screen each listen for it. The button's rect lets the phone grow the app out of it
const OPEN_WORK = "open-best-work"

// Who this is, first in the widget column: the widgets alone don't say whose Mac it is, or where the work is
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
          width={52}
          height={52}
          className="size-[52px] shrink-0 rounded-full bg-neutral-100 object-cover shadow-[0_0_0_0.5px_rgb(0_0_0/0.15)] dark:bg-neutral-700"
        />
        <div className="min-w-0">
          <h1 className="truncate text-[1.25rem] leading-tight font-bold tracking-[-0.01em]">{OWNER.name}</h1>
          <p className="truncate text-[0.8125rem] text-neutral-500 dark:text-neutral-400">
            {OWNER.role} · {PROFILE.location.split(",")[0]}
          </p>
        </div>
      </div>
      <p className="line-clamp-2 text-[0.9375rem] leading-snug font-medium">{PROFILE.pitch}</p>
      <button
        type="button"
        onClick={(e) =>
          window.dispatchEvent(new CustomEvent(OPEN_WORK, { detail: e.currentTarget.getBoundingClientRect() }))
        }
        className="flex h-8 w-fit items-center gap-1.5 rounded-full bg-tint px-3.5 text-[0.8125rem] font-semibold text-white outline-none hover:brightness-110 focus-visible:ring-2 focus-visible:ring-tint/60 focus-visible:ring-offset-2"
      >
        See my best work
        <ArrowRight aria-hidden className="size-3.5" strokeWidth={2.5} />
      </button>
    </section>
  )
}

export { OPEN_WORK, ProfileWidget }

"use client"

import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"
import { ChevronLeft, ChevronRight, type LucideIcon } from "lucide-react"

import { spring } from "@/lib/springs"
import { cn } from "@/lib/utils"

// iOS navigation for Files and Settings. On iPhone the detail pushes over the list from the right (the list slides
// a third of the way left under it); on iPad they sit side by side, like a split view.
// Trade-off: no edge-swipe back; Safari owns that edge for its own history. The back button does it
function Navigation({
  split,
  list,
  detail,
  detailKey,
}: {
  split: boolean
  list: React.ReactNode
  detail: React.ReactNode | null
  detailKey: string | null
}) {
  const reduceMotion = useReducedMotion()

  if (split) {
    return (
      <div className="flex h-full">
        <div className="relative w-[320px] shrink-0 border-r border-black/10 dark:border-white/15">{list}</div>
        <div className="relative min-w-0 flex-1">{detail}</div>
      </div>
    )
  }

  const push = reduceMotion ? { opacity: 0 } : { x: "100%" }
  return (
    <div className="relative h-full overflow-hidden">
      <motion.div
        className="absolute inset-0"
        animate={reduceMotion ? {} : { x: detailKey ? "-30%" : 0 }}
        transition={spring.default}
        inert={!!detailKey}
      >
        {list}
      </motion.div>
      <AnimatePresence initial={false}>
        {detailKey && (
          <motion.div
            key={detailKey}
            initial={push}
            animate={{ x: 0, opacity: 1 }}
            exit={push}
            transition={reduceMotion ? { duration: 0.15 } : spring.default}
            className="absolute inset-0 shadow-[-8px_0_24px_rgb(0_0_0/0.1)]"
          >
            {detail}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// A screen with a large title that collapses into the bar as the content scrolls under it, and a back button (or a
// Cancel, for a compose sheet).
// `fill`: the content owns the whole area below the bar and its own scrolling (a document, an image viewer), so the
// title stays in the bar
function Screen({
  title,
  back,
  onBack,
  onCancel,
  fill,
  children,
}: {
  title: string
  back?: string
  onBack?: () => void
  onCancel?: () => void
  fill?: boolean
  children: React.ReactNode
}) {
  const [scrolled, setScrolled] = React.useState(!!fill)

  return (
    <div className="absolute inset-0 flex flex-col bg-[#f2f2f7] dark:bg-black">
      <header
        className={cn(
          "relative z-10 flex h-11 shrink-0 items-center px-2 transition-colors",
          scrolled && "bg-[#f9f9f9]/80 shadow-[0_0.5px_0_rgb(0_0_0/0.15)] backdrop-blur-xl dark:bg-[#1d1d1d]/80 dark:shadow-[0_0.5px_0_rgb(255_255_255/0.15)]"
        )}
      >
        {back && (
          <button
            type="button"
            onClick={onBack}
            className="flex h-11 min-w-11 items-center text-[1.0625rem] text-tint outline-none focus-visible:ring-2 focus-visible:ring-tint"
          >
            <ChevronLeft aria-hidden className="size-7" strokeWidth={2.25} />
            <span className="-ml-0.5 max-w-22 truncate">{back}</span>
          </button>
        )}
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="flex h-11 min-w-11 items-center px-2 text-[1.0625rem] text-tint outline-none focus-visible:ring-2 focus-visible:ring-tint"
          >
            Cancel
          </button>
        )}
        <p
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-x-[7.75rem] truncate text-center text-[1.0625rem] font-semibold transition-opacity",
            !scrolled && "opacity-0"
          )}
        >
          {title}
        </p>
      </header>
      {fill ? (
        <div className="relative min-h-0 flex-1">{children}</div>
      ) : (
        <div
          onScroll={(event) => setScrolled(event.currentTarget.scrollTop > 36)}
          className="min-h-0 flex-1 touch-pan-y overflow-y-auto overscroll-contain px-4 pb-12 text-[1.0625rem]"
        >
          <h1 className="mb-3 px-1 text-[2.125rem] leading-[1.2] font-bold tracking-[-0.022em]">{title}</h1>
          {children}
        </div>
      )}
    </div>
  )
}

// An inset grouped list section, iOS 26 style
function List({ header, children }: { header?: string; children: React.ReactNode }) {
  return (
    <section className="mb-6">
      {header && (
        <h2 className="mb-1.5 px-4 text-[0.8125rem] font-semibold text-neutral-500 dark:text-neutral-400">{header}</h2>
      )}
      <ul className="overflow-hidden rounded-[26px] bg-white dark:bg-[#1c1c1e]">{children}</ul>
    </section>
  )
}

// A tappable row: leading art, label, an optional value, and a chevron. `href` makes it a link out
function ListRow({
  label,
  detail,
  leading,
  selected,
  href,
  onSelect,
  trailing = ChevronRight,
}: {
  label: string
  detail?: React.ReactNode
  leading?: React.ReactNode
  selected?: boolean
  href?: string
  onSelect?: () => void
  trailing?: LucideIcon
}) {
  const Trailing = trailing
  const className = cn(
    "flex min-h-11 w-full items-center gap-3 px-4 py-1.5 text-left outline-none focus-visible:bg-black/5 active:bg-black/10 dark:focus-visible:bg-white/10 dark:active:bg-white/15",
    selected && "bg-selection text-white active:bg-selection dark:active:bg-selection"
  )
  const body = (
    <>
      {leading}
      {/* Hairlines run from the label, not the leading art, like iOS */}
      <span className="flex min-h-11 min-w-0 flex-1 items-center gap-2 border-b border-black/10 py-1 group-last:border-0 dark:border-white/15">
        <span className="min-w-0 flex-1 truncate">{label}</span>
        {detail !== undefined && (
          <span className={cn("shrink-0 truncate", selected ? "text-white/80" : "text-neutral-500 dark:text-neutral-400")}>
            {detail}
          </span>
        )}
        <Trailing
          aria-hidden
          className={cn("size-4 shrink-0", selected ? "text-white/80" : "text-neutral-400 dark:text-neutral-500")}
          strokeWidth={2.5}
        />
      </span>
    </>
  )

  return (
    <li className="group">
      {href ? (
        <a href={href} target="_blank" rel="noopener" className={className}>
          {body}
        </a>
      ) : (
        <button type="button" onClick={onSelect} aria-current={selected} className={className}>
          {body}
        </button>
      )}
    </li>
  )
}

// The rounded colour tile Settings puts in front of each row
function Tile({ icon: Icon, className }: { icon: LucideIcon; className: string }) {
  return (
    <span aria-hidden className={cn("flex size-[30px] shrink-0 items-center justify-center rounded-[8px] text-white", className)}>
      <Icon className="size-[18px]" strokeWidth={2} />
    </span>
  )
}

export { List, ListRow, Navigation, Screen, Tile }

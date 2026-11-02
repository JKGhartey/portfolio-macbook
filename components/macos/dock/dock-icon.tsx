import * as React from "react"
import Image from "next/image"
import { animate, motion, useMotionValue, useSpring, useTransform, type MotionValue } from "motion/react"

import { useBadge } from "@/components/apps/use-badge"
import type { App } from "@/lib/apps"
import { spring } from "@/lib/springs"
import { cn } from "@/lib/utils"

import { CalendarTile } from "./calendar-tile"

const IMAGE_SIZE = 103 // largest the art is ever drawn (64px at 1.6x), so the srcset never changes
const MAGNIFY_RANGE = 150 // px either side of the cursor, ~3 icons

// One app in the Dock: grows as `mouseX` nears it (from `baseSize` up to `maxSize`), bounces on launch, and carries
// its badge, running dot and name tooltip
function DockIcon({
  ref,
  app,
  mouseX,
  baseSize,
  maxSize,
  running,
  menuOpen,
  tabIndex,
  movable,
  onFocus,
  onLaunch,
  bounce,
}: {
  ref: React.Ref<HTMLButtonElement>
  app: App
  mouseX: MotionValue<number>
  baseSize: number
  maxSize: number
  running: boolean
  menuOpen: boolean
  tabIndex: number
  movable: boolean
  onFocus: () => void
  onLaunch: () => void
  bounce: boolean
}) {
  const buttonRef = React.useRef<HTMLButtonElement>(null)
  const y = useMotionValue(0)

  const target = useTransform(mouseX, (x) => {
    const rect = buttonRef.current?.getBoundingClientRect()
    if (!rect) {
      return baseSize
    }

    const distance = x - (rect.left + rect.width / 2)
    if (Math.abs(distance) > MAGNIFY_RANGE) {
      return baseSize
    }

    // Cosine falloff: full size under the cursor, easing to base at the range edge
    const falloff = (Math.cos((Math.PI * distance) / MAGNIFY_RANGE) + 1) / 2
    return baseSize + (maxSize - baseSize) * falloff
  })
  // Fast and critically damped: tracks the cursor without visible lag, settles smoothly on leave
  const size = useSpring(target, { bounce: 0, visualDuration: 0.12 })
  const badgeScale = useTransform(size, (s) => s / baseSize)
  const badge = useBadge(app)

  async function launch() {
    onLaunch()
    // Like macOS, only a launch bounces; clicking an app that's already running just brings it forward
    if (!bounce || running) {
      return
    }

    await animate(y, -18, spring.snappy)
    animate(y, 0, spring.momentum)
  }

  return (
    <motion.button
      ref={(el) => {
        buttonRef.current = el
        if (typeof ref === "function") {
          ref(el)
        }
      }}
      type="button"
      data-dock-id={app.id} // windows read this icon's position to open from / minimize into it
      tabIndex={tabIndex}
      aria-keyshortcuts={movable ? "Alt+ArrowLeft Alt+ArrowRight" : undefined}
      onFocus={onFocus}
      onClick={launch}
      style={{ width: size, height: size, y }}
      className="group relative flex shrink-0 items-center justify-center rounded-[22.37%] outline-none focus-visible:ring-3 focus-visible:ring-primary/50"
      // While its menu is open the icon stays darkened, like a held press, and its name tooltip steps aside
      data-menu-open={menuOpen || undefined}
    >
      {/* The button's name. Not the tooltip, which tools that skip invisible text would miss, and not aria-label,
          which would have to repeat the Calendar icon's visible date to pass label-in-name checks */}
      <span className="sr-only">
        {[app.title, badge !== undefined && `${badge} new`, running && "open"].filter(Boolean).join(", ")}
      </span>
      {app.id === "calendar" ? (
        <CalendarTile />
      ) : app.image ? (
        <Image
          src={app.image}
          alt=""
          width={IMAGE_SIZE}
          height={IMAGE_SIZE}
          // Lazy, the default: eager made React preload every Dock icon in <head>, on phones too (where the Dock is
          // hidden), and on a slow connection those downloads held up the stylesheet the first paint waits for
          draggable={false}
          // Icons are Figma exports with blank space under the art: show only the top square.
          // drop-shadow (not box-shadow) so non-squircle art like Trash gets a shadow that follows its shape
          className="size-[84%] object-cover object-top drop-shadow-[0_1px_1.5px_rgb(0_0_0/0.3)] select-none group-active:brightness-75 group-data-menu-open:brightness-75"
        />
      ) : (
        // macOS icon grid: the tile fills ~84% of its slot, the rest is breathing room
        <span
          aria-hidden
          className={cn(
            "flex size-[84%] items-center justify-center rounded-[22.37%] bg-linear-to-b text-white shadow-[inset_0_0.5px_0_rgb(255_255_255/0.4),0_1px_1.5px_rgb(0_0_0/0.3),0_3px_6px_rgb(0_0_0/0.15)] group-active:brightness-75 group-data-menu-open:brightness-75",
            app.gradient
          )}
        >
          <app.icon className="size-[58%]" strokeWidth={1.75} />
        </span>
      )}
      {badge !== undefined && (
        // Scales with the icon during magnification, like macOS, pinned to the icon's top-right corner
        <motion.span
          aria-hidden
          style={{ scale: badgeScale }}
          className="absolute -top-0.5 -right-0.5 flex h-[18px] min-w-[18px] origin-top-right items-center justify-center rounded-full bg-[#FF3B30] px-1 text-[0.6875rem] leading-none font-semibold text-white shadow-[0_1px_2px_rgb(0_0_0/0.3)]"
        >
          {badge}
        </motion.span>
      )}
      {running && (
        <span
          aria-hidden
          className="absolute -bottom-[3px] left-1/2 size-1 -translate-x-1/2 rounded-full bg-black/60 dark:bg-white/60"
        />
      )}
      <span
        aria-hidden
        className="material-tooltip pointer-events-none absolute bottom-full left-1/2 mb-3 -translate-x-1/2 rounded-[10px] px-3 py-1 text-[0.875rem] leading-5 whitespace-nowrap text-foreground opacity-0 transition-opacity duration-100 group-hover:opacity-100 group-focus-visible:opacity-100 group-data-menu-open:opacity-0!">
        {app.title}
        <span className="material-tooltip-caret absolute top-full left-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45" />
      </span>
    </motion.button>
  )
}

export { DockIcon }

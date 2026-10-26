"use client"

import * as React from "react"
import Image from "next/image"
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react"

import { apps, type App } from "@/lib/apps"
import { spring } from "@/lib/springs"
import { cn } from "@/lib/utils"

const BASE_SIZE = 48
const MAX_SIZE = 77 // 1.6x
const MAGNIFY_RANGE = 150 // px either side of the cursor, ~3 icons

function Dock({ onOpen }: { onOpen?: (id: string) => void }) {
  const mouseX = useMotionValue(Infinity)
  const reduceMotion = useReducedMotion()
  const [active, setActive] = React.useState(0)
  // ponytail: local until the window manager exists, then lift it there. About opens on load (DESIGN.md §6)
  const [running, setRunning] = React.useState(() => new Set(["about"]))
  const itemsRef = React.useRef<(HTMLButtonElement | null)[]>([])
  const firstTrailing = apps.findIndex((app) => app.trailing)

  function onKeyDown(event: React.KeyboardEvent) {
    const last = apps.length - 1
    const next = {
      ArrowRight: active === last ? 0 : active + 1,
      ArrowLeft: active === 0 ? last : active - 1,
      Home: 0,
      End: last,
    }[event.key]

    if (next === undefined) {
      return
    }

    event.preventDefault()
    itemsRef.current[next]?.focus()
  }

  return (
    <div
      role="toolbar"
      aria-label="Dock"
      onKeyDown={onKeyDown}
      onPointerMove={(event) => {
        if (!reduceMotion && event.pointerType === "mouse") {
          mouseX.set(event.clientX)
        }
      }}
      onPointerLeave={() => mouseX.set(Infinity)}
      className="material-dock fixed bottom-1 left-1/2 hidden h-[58px] -translate-x-1/2 items-end gap-0.5 rounded-[18px] px-1.5 pt-1 pb-1.5 macos:flex"
    >
      {apps.map((app, i) => (
        <React.Fragment key={app.id}>
          {i === firstTrailing && (
            <div
              role="separator"
              aria-orientation="vertical"
              className="mx-1.5 my-1 w-px self-stretch bg-black/15 dark:bg-white/20"
            />
          )}
          <DockIcon
            ref={(el) => {
              itemsRef.current[i] = el
            }}
            app={app}
            mouseX={mouseX}
            running={running.has(app.id)}
            tabIndex={i === active ? 0 : -1}
            onFocus={() => setActive(i)}
            onLaunch={() => {
              if (!app.trailing) {
                setRunning((prev) => new Set(prev).add(app.id))
              }
              onOpen?.(app.id)
            }}
            bounce={!reduceMotion}
          />
        </React.Fragment>
      ))}
    </div>
  )
}

function DockIcon({
  ref,
  app,
  mouseX,
  running,
  tabIndex,
  onFocus,
  onLaunch,
  bounce,
}: {
  ref: React.Ref<HTMLButtonElement>
  app: App
  mouseX: MotionValue<number>
  running: boolean
  tabIndex: number
  onFocus: () => void
  onLaunch: () => void
  bounce: boolean
}) {
  const buttonRef = React.useRef<HTMLButtonElement>(null)
  const y = useMotionValue(0)

  const target = useTransform(mouseX, (x) => {
    const rect = buttonRef.current?.getBoundingClientRect()
    if (!rect) {
      return BASE_SIZE
    }

    const distance = x - (rect.left + rect.width / 2)
    if (Math.abs(distance) > MAGNIFY_RANGE) {
      return BASE_SIZE
    }

    // Cosine falloff: full size under the cursor, easing to base at the range edge
    const falloff = (Math.cos((Math.PI * distance) / MAGNIFY_RANGE) + 1) / 2
    return BASE_SIZE + (MAX_SIZE - BASE_SIZE) * falloff
  })
  // Fast and critically damped: tracks the cursor without visible lag, settles smoothly on leave
  const size = useSpring(target, { bounce: 0, visualDuration: 0.12 })

  async function launch() {
    onLaunch()
    if (!bounce) {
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
      tabIndex={tabIndex}
      onFocus={onFocus}
      onClick={launch}
      style={{ width: size, height: size, y }}
      className="group relative flex shrink-0 items-center justify-center rounded-[22.37%] outline-none focus-visible:ring-3 focus-visible:ring-primary/50"
    >
      {app.image ? (
        <Image
          src={app.image}
          alt=""
          width={MAX_SIZE}
          height={MAX_SIZE}
          loading="eager"
          draggable={false}
          // Icons are Figma exports with blank space under the art: show only the top square.
          // drop-shadow (not box-shadow) so non-squircle art like Trash gets a shadow that follows its shape
          className="size-[84%] object-cover object-top drop-shadow-[0_1px_1.5px_rgb(0_0_0/0.3)] select-none group-active:brightness-75"
        />
      ) : (
        // macOS icon grid: the tile fills ~84% of its slot, the rest is breathing room
        <span
          aria-hidden
          className={cn(
            "flex size-[84%] items-center justify-center rounded-[22.37%] bg-linear-to-b text-white shadow-[inset_0_0.5px_0_rgb(255_255_255/0.4),0_1px_1.5px_rgb(0_0_0/0.3),0_3px_6px_rgb(0_0_0/0.15)] group-active:brightness-75",
            app.gradient
          )}
        >
          <app.icon className="size-[58%]" strokeWidth={1.75} />
        </span>
      )}
      {app.badge !== undefined && (
        <span
          aria-hidden
          className="absolute -top-0.5 -right-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#FF3B30] px-1 text-[0.6875rem] leading-none font-semibold text-white shadow-[0_1px_2px_rgb(0_0_0/0.3)]"
        >
          {app.badge}
        </span>
      )}
      {running && (
        <span
          aria-hidden
          className="absolute -bottom-[3px] left-1/2 size-1 -translate-x-1/2 rounded-full bg-black/60 dark:bg-white/60"
        />
      )}
      <span className="material-tooltip pointer-events-none absolute bottom-full left-1/2 mb-3 -translate-x-1/2 rounded-[10px] px-3 py-1 text-[0.875rem] leading-5 whitespace-nowrap text-foreground opacity-0 transition-opacity duration-100 group-hover:opacity-100 group-focus-visible:opacity-100">
        {app.title}
        {app.badge !== undefined && <span className="sr-only">, {app.badge} new</span>}
        {running && <span className="sr-only">, open</span>}
        <span
          aria-hidden
          className="material-tooltip-caret absolute top-full left-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45"
        />
      </span>
    </motion.button>
  )
}

export { Dock }

"use client"

import * as React from "react"
import Image from "next/image"
import { ContextMenu } from "@base-ui/react/context-menu"
import {
  animate,
  AnimatePresence,
  motion,
  Reorder,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react"

import { Check, ChevronRight } from "lucide-react"

import { apps, type App } from "@/lib/apps"
import { useSettings } from "@/components/macos/settings"
import { currentMinute, subscribeMinute } from "@/lib/menu-clock"
import { formatOptions } from "@/lib/settings"
import {
  loadOrder,
  loadRemoved,
  onDockReset,
  resetDock,
  saveOrder,
  saveRemoved,
} from "@/lib/dock-order"
import { spring } from "@/lib/springs"
import { cn } from "@/lib/utils"

// Icon size comes from Settings ▸ Desktop & Dock; magnification grows it 1.6x under the cursor
const MAGNIFY = 1.6
const IMAGE_SIZE = 103 // largest the art is ever drawn (64px at 1.6x), so the srcset never changes
const MAGNIFY_RANGE = 150 // px either side of the cursor, ~3 icons

// Visitors can rearrange the apps; Résumé and Trash stay fixed after the divider
const movable = apps.filter((app) => !app.trailing)
const trailing = apps.filter((app) => app.trailing)
const defaultOrder = movable.map((app) => app.id)
const removable = apps.filter((app) => !app.permanent).map((app) => app.id)
const subscribeNothing = () => () => {}

// An app's right-click menu, from Desktop: `sections` (window list, app commands, recent folders) go above the
// Dock's own Options ▸, `actions` (Show All Windows, Hide, Quit) below it. No actions means "Open"
type DockMenuItem = {
  label: string
  onSelect?: () => void
  disabled?: boolean
  mark?: "check" | "diamond"
}
type DockMenu = { sections: DockMenuItem[][]; actions: DockMenuItem[] }

// macOS menu look, as in the menu bar and the Finder toolbar
const POPUP =
  "material-popover min-w-[200px] origin-(--transform-origin) rounded-[10px] p-1 text-[0.8125rem] text-foreground outline-none transition-[opacity,scale] duration-150 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:data-starting-style:scale-100"
const ROW =
  "flex h-6 cursor-default items-center gap-1.5 rounded-[5px] px-2 outline-none select-none data-disabled:opacity-40 data-highlighted:bg-selection data-highlighted:text-white data-popup-open:bg-black/5 dark:data-popup-open:bg-white/10"
const SEPARATOR = "mx-2 my-1 h-px bg-black/10 dark:bg-white/15"

// Lets launchFromDock open apps whose icon was removed from the Dock
let openRemoved: ((id: string) => void) | undefined

// `running` comes from the window state in Desktop: an app gets a dot while it has a window (open or minimized)
function Dock({
  onOpen,
  running = [],
  menuFor,
}: {
  onOpen?: (id: string) => void
  running?: string[]
  menuFor?: (id: string) => DockMenu
}) {
  const mouseX = useMotionValue(Infinity)
  const reduceMotion = useReducedMotion()
  const [active, setActive] = React.useState(0)
  const itemsRef = React.useRef<(HTMLButtonElement | null)[]>([])
  const groupRef = React.useRef<HTMLDivElement>(null)
  const dragged = React.useRef(false)
  const [announcement, setAnnouncement] = React.useState("")
  // Right-click target: an app's icon, or null for the Dock itself (Reset Dock). Kept after closing so the
  // menu doesn't swap contents while it fades out
  const [menu, setMenu] = React.useState<{ app: App; el: HTMLElement } | null>(
    null
  )
  const [menuOpen, setMenuOpen] = React.useState(false)
  const { dockSize, magnification } = useSettings()
  const maxSize = magnification ? dockSize * MAGNIFY : dockSize

  React.useEffect(() => {
    openRemoved = onOpen
  }, [onOpen])

  // The saved order and removals only exist in the browser, so the server and hydration render the default
  const hydrated = React.useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false
  )
  const [picked, setPicked] = React.useState<string[] | null>(null)
  const [pickedRemoved, setPickedRemoved] = React.useState<string[] | null>(
    null
  )
  const order = picked ?? (hydrated ? loadOrder(defaultOrder) : defaultOrder)
  const removed = pickedRemoved ?? (hydrated ? loadRemoved(removable) : [])

  React.useEffect(
    () =>
      onDockReset(() => {
        setPicked(defaultOrder)
        setPickedRemoved([])
        setAnnouncement("Dock reset to the default apps and order")
      }),
    []
  )
  // Like macOS, a removed app that's still running keeps its icon until it quits
  const shown = (id: string) => !removed.includes(id) || running.includes(id)
  const visible = order.filter(shown)
  const isDefault =
    removed.length === 0 && order.every((id, i) => id === defaultOrder[i])
  const icons = [
    ...visible.map((id) => movable.find((app) => app.id === id)!),
    ...trailing.filter((app) => shown(app.id)),
  ]

  // Takes the visible order; hidden (removed) apps keep a place at the end
  function reorder(next: string[]) {
    const full = [...next, ...order.filter((id) => !next.includes(id))]
    setPicked(full)
    saveOrder(full)
  }

  function setRemoved(next: string[]) {
    setPickedRemoved(next)
    saveRemoved(next)
  }

  function onKeyDown(event: React.KeyboardEvent) {
    // ⌥← / ⌥→ moves the focused app. React keeps focus on the moved button, so only the roving index follows
    if (
      event.altKey &&
      (event.key === "ArrowLeft" || event.key === "ArrowRight")
    ) {
      event.preventDefault()
      const to = active + (event.key === "ArrowRight" ? 1 : -1)
      if (active >= visible.length || to < 0 || to >= visible.length) {
        return
      }

      const next = [...visible]
      next.splice(to, 0, next.splice(active, 1)[0])
      reorder(next)
      setActive(to)
      setAnnouncement(
        `${icons[active].title} moved to position ${to + 1} of ${visible.length}`
      )
      return
    }

    const last = icons.length - 1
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

  // Removing doesn't animate under reduced motion; otherwise the icon goes up in a puff, like macOS
  const poof = reduceMotion
    ? { opacity: 0, transition: { duration: 0.15 } }
    : {
        opacity: 0,
        scale: 1.4,
        filter: "blur(6px)",
        transition: { duration: 0.25, ease: "easeOut" as const },
      }

  function icon(app: App, i: number) {
    return (
      <DockIcon
        ref={(el) => {
          itemsRef.current[i] = el
        }}
        app={app}
        mouseX={mouseX}
        baseSize={dockSize}
        maxSize={maxSize}
        running={running.includes(app.id)}
        menuOpen={menuOpen && menu?.app.id === app.id}
        tabIndex={i === active ? 0 : -1}
        movable={i < visible.length}
        onFocus={() => setActive(i)}
        onLaunch={() => onOpen?.(app.id)}
        bounce={!reduceMotion}
      />
    )
  }

  function appMenu(app: App) {
    const { sections, actions } = menuFor?.(app.id) ?? {
      sections: [],
      actions: [],
    }
    const isRunning = running.includes(app.id)
    const kept = !removed.includes(app.id)
    const options: DockMenuItem[] = app.permanent
      ? [{ label: "Keep in Dock", mark: "check", disabled: true }]
      : isRunning
        ? [
            {
              label: "Keep in Dock",
              mark: kept ? "check" : undefined,
              onSelect: () =>
                setRemoved(
                  kept
                    ? [...removed, app.id]
                    : removed.filter((id) => id !== app.id)
                ),
            },
          ]
        : [
            {
              label: "Remove from Dock",
              onSelect: () => {
                setRemoved([...removed, app.id])
                setAnnouncement(`${app.title} removed from the Dock`)
              },
            },
          ]

    return (
      <>
        {sections
          .filter((section) => section.length)
          .map((section, i) => (
            <React.Fragment key={i}>
              {section.map((item, j) => (
                <MenuRow key={j} item={item} />
              ))}
              <ContextMenu.Separator className={SEPARATOR} />
            </React.Fragment>
          ))}
        <ContextMenu.SubmenuRoot>
          <ContextMenu.SubmenuTrigger className={ROW}>
            <span className="size-3.5 shrink-0" />
            <span className="mr-auto">Options</span>
            <ChevronRight aria-hidden className="size-3.5 opacity-60" />
          </ContextMenu.SubmenuTrigger>
          <ContextMenu.Portal>
            <ContextMenu.Positioner
              sideOffset={4}
              alignOffset={-4}
              className="z-50 outline-none"
            >
              <ContextMenu.Popup className={POPUP}>
                {options.map((item) => (
                  <MenuRow key={item.label} item={item} />
                ))}
              </ContextMenu.Popup>
            </ContextMenu.Positioner>
          </ContextMenu.Portal>
        </ContextMenu.SubmenuRoot>
        <ContextMenu.Separator className={SEPARATOR} />
        {(actions.length
          ? actions
          : [{ label: "Open", onSelect: () => launchFromDock(app.id) }]
        ).map((item) => (
          <MenuRow key={item.label} item={item} />
        ))}
      </>
    )
  }

  return (
    <ContextMenu.Root onOpenChange={setMenuOpen}>
      <ContextMenu.Trigger
        role="toolbar"
        aria-label="Dock"
        onKeyDown={onKeyDown}
        // Before Base UI opens the menu: which icon was it, if any (the context-menu key targets the focused icon)
        onContextMenuCapture={(event) => {
          const el = (event.target as Element).closest<HTMLElement>(
            "[data-dock-id]"
          )
          const app = el && apps.find((a) => a.id === el.dataset.dockId)
          setMenu(el && app ? { app, el } : null)
        }}
        onPointerMove={(event) => {
          if (!reduceMotion && event.pointerType === "mouse") {
            mouseX.set(event.clientX)
          }
        }}
        onPointerLeave={() => mouseX.set(Infinity)}
        // z-35: above every window (z 10+) and the About panel (30), like macOS's Dock; below the menu bar (40),
        // the Genie strips (40, a minimizing window pours over the Dock) and menus (50).
        // ponytail: windows stack 10 + index, so past ~25 open windows they'd climb over the Dock; cap the window range if that ever matters
        // Full screen or auto-hide (the tucked: variant): slides below the screen edge; a 6px strip along the bottom edge (::before) brings it back on hover,
        // ::after keeps it while the pointer sits in the 4px gap under it, and it stays while focused or its menu is open
        // Hidden until hydrated: the server only knows the default size, so it would show and then shrink to the visitor's
        style={{ height: dockSize + 10 }}
        className={cn(
          "material-dock fixed bottom-1 left-1/2 z-[35] hidden -translate-x-1/2 items-end gap-0.5 rounded-[18px] px-1.5 pt-1 pb-1.5 transition-transform duration-300 macos:flex tucked:translate-y-[calc(100%+4px)] tucked:before:absolute tucked:before:inset-x-0 tucked:before:bottom-full tucked:before:h-1.5 tucked:before:content-[''] tucked:after:absolute tucked:after:inset-x-0 tucked:after:top-full tucked:after:h-2 tucked:after:content-[''] tucked:focus-within:translate-y-0 tucked:hover:translate-y-0 tucked:data-popup-open:translate-y-0",
          !hydrated && "invisible"
        )}
      >
        <Reorder.Group
          // Remount once the saved order and size are read, so icons start there instead of animating from the defaults
          key={String(hydrated)}
          ref={groupRef}
          as="div"
          axis="x"
          values={visible}
          onReorder={reorder}
          // Motion swallows the click after a drag that reordered; this also covers one dropped back in place
          onPointerDownCapture={() => (dragged.current = false)}
          onClickCapture={(event) => {
            if (dragged.current) {
              dragged.current = false
              event.preventDefault()
              event.stopPropagation()
            }
          }}
          className="relative flex items-end gap-0.5"
        >
          {/* popLayout: neighbours close the gap while a removed icon puffs away */}
          <AnimatePresence initial={false} mode="popLayout">
            {icons.slice(0, visible.length).map((app, i) => (
              <Reorder.Item
                key={app.id}
                as="div"
                value={app.id}
                tabIndex={-1} // focus stays on the button inside; the toolbar's roving focus handles the keyboard
                layout="position" // magnification animates size, so only spring positions
                transition={reduceMotion ? { duration: 0 } : spring.move}
                exit={poof}
                dragConstraints={groupRef}
                onDragStart={() => (dragged.current = true)}
                className="flex shrink-0"
              >
                {icon(app, i)}
              </Reorder.Item>
            ))}
          </AnimatePresence>
        </Reorder.Group>
        <div
          role="separator"
          aria-orientation="vertical"
          className="mx-1.5 my-1 w-px self-stretch bg-black/15 dark:bg-white/20"
        />
        <AnimatePresence key={`trailing-${hydrated}`} initial={false} mode="popLayout">
          {icons.slice(visible.length).map((app, i) => (
            <motion.div
              key={app.id}
              layout="position"
              exit={poof}
              className="flex shrink-0"
            >
              {icon(app, visible.length + i)}
            </motion.div>
          ))}
        </AnimatePresence>
        <span aria-live="polite" className="sr-only">
          {announcement}
        </span>
      </ContextMenu.Trigger>
      <ContextMenu.Portal>
        {/* An app's menu opens above its icon, like macOS; the Dock's own menu opens at the cursor */}
        <ContextMenu.Positioner
          anchor={menu?.el}
          side={menu ? "top" : undefined}
          align={menu ? "center" : undefined}
          sideOffset={menu ? 14 : undefined}
          className="z-50"
        >
          <ContextMenu.Popup className={POPUP}>
            {menu ? (
              appMenu(menu.app)
            ) : (
              <ContextMenu.Item
                disabled={isDefault}
                onClick={resetDock}
                className={ROW}
              >
                Reset Dock
              </ContextMenu.Item>
            )}
          </ContextMenu.Popup>
        </ContextMenu.Positioner>
      </ContextMenu.Portal>
    </ContextMenu.Root>
  )
}

// macOS Dock menus keep a mark column: ✓ for the front window or a set option, ◆ for a minimized window
function MenuRow({ item }: { item: DockMenuItem }) {
  return (
    <ContextMenu.Item
      className={ROW}
      disabled={item.disabled}
      onClick={item.onSelect}
    >
      <span
        aria-hidden
        className="flex size-3.5 shrink-0 items-center justify-center"
      >
        {item.mark === "check" && (
          <Check className="size-3.5" strokeWidth={2.5} />
        )}
        {item.mark === "diamond" && (
          <span className="text-[0.625rem] leading-none">◆</span>
        )}
      </span>
      <span className="mr-auto pr-6">{item.label}</span>
      {item.mark && (
        <span className="sr-only">
          {item.mark === "check" ? ", current" : ", minimized"}
        </span>
      )}
    </ContextMenu.Item>
  )
}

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
      {app.id === "calendar" ? (
        <CalendarTile />
      ) : app.image ? (
        <Image
          src={app.image}
          alt=""
          width={IMAGE_SIZE}
          height={IMAGE_SIZE}
          loading="eager"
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
      {app.badge !== undefined && (
        // Scales with the icon during magnification, like macOS, pinned to the icon's top-right corner
        <motion.span
          aria-hidden
          style={{ scale: badgeScale }}
          className="absolute -top-0.5 -right-0.5 flex h-[18px] min-w-[18px] origin-top-right items-center justify-center rounded-full bg-[#FF3B30] px-1 text-[0.6875rem] leading-none font-semibold text-white shadow-[0_1px_2px_rgb(0_0_0/0.3)]"
        >
          {app.badge}
        </motion.span>
      )}
      {running && (
        <span
          aria-hidden
          className="absolute -bottom-[3px] left-1/2 size-1 -translate-x-1/2 rounded-full bg-black/60 dark:bg-white/60"
        />
      )}
      <span className="material-tooltip pointer-events-none absolute bottom-full left-1/2 mb-3 -translate-x-1/2 rounded-[10px] px-3 py-1 text-[0.875rem] leading-5 whitespace-nowrap text-foreground opacity-0 transition-opacity duration-100 group-hover:opacity-100 group-focus-visible:opacity-100 group-data-menu-open:opacity-0!">
        {app.title}
        {app.badge !== undefined && (
          <span className="sr-only">, {app.badge} new</span>
        )}
        {running && <span className="sr-only">, open</span>}
        <span
          aria-hidden
          className="material-tooltip-caret absolute top-full left-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45"
        />
      </span>
    </motion.button>
  )
}

// Today's date, like the macOS Calendar icon, in the language and time zone from System Settings. The server
// doesn't know the visitor's date, so it draws the blank page and the browser fills it in
function CalendarTile() {
  const minute = React.useSyncExternalStore(subscribeMinute, currentMinute, () => null)
  const { locale, timeZone } = formatOptions(useSettings())
  // formatToParts: some languages add a suffix to the day ("26日"); the icon shows only the number
  const part = (type: "weekday" | "day") =>
    minute === null
      ? null
      : new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", timeZone })
          .formatToParts(new Date(minute * 60_000))
          .find((p) => p.type === type)?.value

  return (
    // cqw: the text scales with the tile while magnification resizes it
    <span
      aria-hidden
      className="flex size-[84%] flex-col items-center rounded-[22.37%] bg-white pt-[9%] leading-none shadow-[0_1px_1.5px_rgb(0_0_0/0.3)] select-none [container-type:size] group-active:brightness-75 group-data-menu-open:brightness-75"
    >
      <span className="text-[18cqw] font-medium text-[#FF3B30]">{part("weekday")}</span>
      <span className="mt-[2cqw] text-[54cqw] font-light tracking-tight text-neutral-900">{part("day")}</span>
    </span>
  )
}

// Opens an app exactly as clicking its Dock icon does (launch bounce included), for Spotlight and Help → Contact
// Exactly a Dock click (bounce included); an app removed from the Dock still opens
function launchFromDock(id: string) {
  const icon = document.querySelector<HTMLElement>(`[data-dock-id="${id}"]`)
  if (icon) {
    icon.click()
  } else {
    openRemoved?.(id)
  }
}

export { Dock, launchFromDock, type DockMenu, type DockMenuItem }

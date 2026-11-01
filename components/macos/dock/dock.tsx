"use client"

import * as React from "react"
import { ContextMenu } from "@base-ui/react/context-menu"
import {
  AnimatePresence,
  motion,
  Reorder,
  useMotionValue,
  useReducedMotion,
} from "motion/react"

import { apps, type App } from "@/lib/apps"
import { useSettings } from "@/components/macos/settings"
import { resetDock } from "@/lib/dock-order"
import { spring } from "@/lib/springs"
import { cn } from "@/lib/utils"

import { DockIcon } from "./dock-icon"
import { AppMenu, POPUP, ROW, type DockMenu } from "./dock-menu"
import { setOpenRemoved } from "./launch"
import { useDockOrder } from "./use-dock-order"

// Icon size comes from Settings ▸ Desktop & Dock; magnification grows it 1.6x under the cursor
const MAGNIFY = 1.6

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
  const dragged = React.useRef(false)
  // Magnification holds still while an icon is dragged: icons resizing under the moving cursor would shift the
  // dragged one off the pointer and leave Motion's swap points measured against stale positions
  const dragging = React.useRef(false)
  const lastX = React.useRef(Infinity)
  const [announcement, setAnnouncement] = React.useState("")
  // Right-click target: an app's icon, or null for the Dock itself (Reset Dock). Kept after closing so the
  // menu doesn't swap contents while it fades out
  const [menu, setMenu] = React.useState<{ app: App; el: HTMLElement } | null>(
    null
  )
  const [menuOpen, setMenuOpen] = React.useState(false)
  const { dockSize, magnification } = useSettings()
  const maxSize = magnification ? dockSize * MAGNIFY : dockSize
  const { hydrated, removed, visible, icons, leading, isDefault, reorder, setRemoved } = useDockOrder(running, setAnnouncement)

  React.useEffect(() => {
    setOpenRemoved(onOpen)
  }, [onOpen])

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
            lastX.current = event.clientX
            if (!dragging.current) {
              mouseX.set(event.clientX)
            }
          }
        }}
        onPointerLeave={() => {
          lastX.current = Infinity
          if (!dragging.current) {
            mouseX.set(Infinity)
          }
        }}
        // z-35: above every window (z 10+) and the About panel (30), like macOS's Dock; below the menu bar (40),
        // the Genie strips (40, a minimizing window pours over the Dock) and menus (50).
        // Trade-off: windows stack 10 + index, so past ~25 open windows they'd climb over the Dock; cap the window range if that ever matters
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
                // Neighbours step aside quickly, like the macOS Dock
                transition={reduceMotion ? { duration: 0 } : spring.snappy}
                exit={poof}
                // No dragConstraints: a ref constraint makes Motion watch the icon and the Dock with ResizeObservers,
                // and every magnification resize then stops the snap back home and leaves the icon stuck off its slot
                // On release the icon keeps its throw velocity and settles critically damped into its slot
                // (Motion's default, stiffness 200 / damping 40, is overdamped and drags out the landing)
                dragTransition={{ bounceStiffness: 500, bounceDamping: 45 }}
                onDragStart={() => {
                  dragged.current = true
                  dragging.current = true
                }}
                // Picks magnification back up wherever the pointer is now
                onDragEnd={() => {
                  dragging.current = false
                  mouseX.set(lastX.current)
                }}
                className="flex shrink-0"
              >
                {icon(app, i)}
              </Reorder.Item>
            ))}
          </AnimatePresence>
        </Reorder.Group>
        {/* Transient apps sit after the kept ones and don't reorder, like a macOS app that isn't kept in the Dock */}
        <AnimatePresence initial={false} mode="popLayout">
          {icons.slice(visible.length, leading).map((app, i) => (
            <motion.div key={app.id} layout="position" exit={poof} className="flex shrink-0">
              {icon(app, visible.length + i)}
            </motion.div>
          ))}
        </AnimatePresence>
        <div
          role="separator"
          aria-orientation="vertical"
          className="mx-1.5 my-1 w-px self-stretch bg-black/15 dark:bg-white/20"
        />
        <AnimatePresence key={`trailing-${hydrated}`} initial={false} mode="popLayout">
          {icons.slice(leading).map((app, i) => (
            <motion.div
              key={app.id}
              layout="position"
              exit={poof}
              className="flex shrink-0"
            >
              {icon(app, leading + i)}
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
              <AppMenu
                app={menu.app}
                menu={menuFor?.(menu.app.id) ?? { sections: [], actions: [] }}
                running={running.includes(menu.app.id)}
                removed={removed}
                onRemove={setRemoved}
                onAnnounce={setAnnouncement}
              />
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

export { Dock }

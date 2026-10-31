import * as React from "react"
import { ContextMenu } from "@base-ui/react/context-menu"
import { Check, ChevronRight } from "lucide-react"

import type { App } from "@/lib/apps"

import { launchFromDock } from "./launch"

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

// An app icon's menu. Options ▸ keeps or removes the app: a running app toggles Keep in Dock (its icon stays until it
// quits), a closed one is removed outright; permanent apps (Finder) always stay
function AppMenu({
  app,
  menu,
  running,
  removed,
  onRemove,
  onAnnounce,
}: {
  app: App
  menu: DockMenu
  running: boolean
  removed: string[]
  onRemove: (next: string[]) => void
  onAnnounce: (message: string) => void
}) {
  const { sections, actions } = menu
  const kept = !removed.includes(app.id)
  const options: DockMenuItem[] = app.permanent
    ? [{ label: "Keep in Dock", mark: "check", disabled: true }]
    : app.transient
    ? [{ label: "Keep in Dock", disabled: true }] // Trade-off: transient apps can't be kept; add it if visitors ask
    : running
      ? [
          {
            label: "Keep in Dock",
            mark: kept ? "check" : undefined,
            onSelect: () =>
              onRemove(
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
              onRemove([...removed, app.id])
              onAnnounce(`${app.title} removed from the Dock`)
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

export { AppMenu, POPUP, ROW, type DockMenu, type DockMenuItem }

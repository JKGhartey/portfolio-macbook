"use client"

import * as React from "react"
import { Menu } from "@base-ui/react/menu"
import { Menubar } from "@base-ui/react/menubar"
import { Popover } from "@base-ui/react/popover"
import { Check, ChevronRight, Wifi } from "lucide-react"
import { AnimatePresence } from "motion/react"

import { AboutPanel, OWNER } from "@/components/macos/about-panel"
import { launchFromDock } from "@/components/macos/dock"
import { JgMark } from "@/components/macos/jg-mark"
import { ControlCenter } from "@/components/macos/control-center"
import { PowerOverlay, type PowerMode } from "@/components/macos/power-overlay"
import {
  BatteryGlyph,
  showSettingsPane,
  useBattery,
  useSettings,
} from "@/components/macos/settings"
import { Spotlight } from "@/components/macos/spotlight"
import { isTypingTarget } from "@/components/theme-provider"
import {
  currentMinute,
  formatMenuClock,
  subscribeMinute,
} from "@/lib/menu-clock"
import {
  ENERGY_MODES,
  energySource,
  formatOptions,
  setSettings,
  type EnergyMode,
} from "@/lib/settings"
import { isShortcut, MACOS_SHELL } from "@/lib/shortcut"
import { searchMenus, type AppMenu, type MenuEntry } from "@/lib/menus"
import { cn } from "@/lib/utils"

// macOS menu look, shared with the Finder toolbar menus and the Dock's Reset Dock menu
const POPUP =
  "material-popover min-w-[200px] origin-(--transform-origin) rounded-[10px] p-1 text-[0.8125rem] text-foreground outline-none transition-[opacity,scale] duration-150 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:data-starting-style:scale-100"
const ROW =
  "flex h-6 cursor-default items-center gap-1.5 rounded-[5px] px-2 outline-none select-none data-disabled:opacity-40 data-highlighted:bg-selection data-highlighted:text-white data-popup-open:bg-black/5 dark:data-popup-open:bg-white/10"
const SEPARATOR = "mx-2 my-1 h-px bg-black/10 dark:bg-white/15"
// Status-area glyphs (battery, Siri, Control Center) get the same pill while their panel is open
const GLYPH =
  "-mx-1.5 flex h-6 items-center rounded-[5px] px-1.5 outline-none data-popup-open:bg-white/25 focus-visible:bg-white/25"
// Menu titles in the bar: the open one gets macOS's translucent pill
const TITLE =
  "flex h-6 items-center rounded-[5px] px-2.5 outline-none select-none data-popup-open:bg-white/25 focus-visible:bg-white/25"

function MenuBar({ menus }: { menus: AppMenu[] }) {
  const [app, ...rest] = menus
  const [about, setAbout] = React.useState(false)
  const [power, setPower] = React.useState<PowerMode | null>(null)
  const [spotlight, setSpotlight] = React.useState(false)
  const siriFrom = React.useRef(false)

  // ⌘K opens Spotlight (⌘Space belongs to the OS)
  React.useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.repeat ||
        isTypingTarget(event.target) ||
        !matchMedia(MACOS_SHELL).matches // no menu bar here, so ⌘K stays the browser's
      ) {
        return
      }
      if (isShortcut(event, "k")) {
        event.preventDefault()
        setSpotlight((open) => !open)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  return (
    <>
      {/* Full screen: slides above the screen edge and comes back (frosted, so it reads over the window) when the
          pointer reaches the top 6px (::after), while focused, or while one of its menus is open */}
      <header className="fixed inset-x-0 top-0 z-40 hidden h-[34px] items-center px-2 text-[0.8125rem] text-white transition-transform duration-300 [text-shadow:0_0_6px_rgb(0_0_0/0.25)] macos:flex fullscreen:-translate-y-full fullscreen:bg-[rgb(246_246_246/0.7)] fullscreen:text-foreground fullscreen:backdrop-blur-[30px] fullscreen:backdrop-saturate-[1.8] fullscreen:[text-shadow:none] fullscreen:after:absolute fullscreen:after:inset-x-0 fullscreen:after:top-full fullscreen:after:h-1.5 fullscreen:after:content-[''] fullscreen:focus-within:translate-y-0 fullscreen:hover:translate-y-0 fullscreen:has-data-popup-open:translate-y-0 dark:fullscreen:bg-[rgb(30_30_30/0.6)]">
        <Menubar className="flex items-center">
          <BarMenu label="j g" title={<JgMark className="size-4" />}>
            <Entries
              items={[
                {
                  type: "item",
                  label: "About This Portfolio",
                  onSelect: () => setAbout(true),
                },
                { type: "separator" },
                {
                  type: "item",
                  label: "Sleep",
                  onSelect: () => setPower("sleep"),
                },
                {
                  type: "item",
                  label: "Restart…",
                  onSelect: () => setPower("restart"),
                },
                {
                  type: "item",
                  label: "Shut Down…",
                  onSelect: () => setPower("shutdown"),
                },
              ]}
            />
          </BarMenu>
          <BarMenu title={<b>{app.label}</b>}>
            <Entries items={app.items} />
          </BarMenu>
          {rest.map((menu) => (
            <BarMenu key={menu.label} title={menu.label}>
              <Entries items={menu.items} />
            </BarMenu>
          ))}
          <HelpMenu menus={menus} />
        </Menubar>
        <div className="ml-auto flex items-center gap-4 pr-2.5">
          <BatteryMenu />
          <Wifi aria-hidden className="size-4" strokeWidth={2} />
          <ControlCenter
            className={GLYPH}
            trigger={
              <ControlCenterGlyph aria-hidden className="size-[13.5px]" />
            }
          />
          <button
            type="button"
            aria-label="Siri"
            // Siri's place in the bar is the way into Spotlight here, and a second click closes it. The press also
            // counts as outside Spotlight, which closes it first, so toggle from the state the press began in
            onPointerDown={() => (siriFrom.current = spotlight)}
            onClick={() => {
              setSpotlight(!siriFrom.current)
              siriFrom.current = false // a keyboard press has no pointerdown, and only reaches here while closed
            }}
            className={GLYPH}
            data-popup-open={spotlight ? "" : undefined}
          >
            <SiriGlyph aria-hidden className="size-[13px]" />
          </button>
          <MenuClock />
        </div>
      </header>
      <Spotlight open={spotlight} onOpenChange={setSpotlight} />
      <AnimatePresence>
        {about && <AboutPanel onClose={() => setAbout(false)} />}
      </AnimatePresence>
      <AnimatePresence>
        {power && (
          <PowerOverlay
            key={power}
            mode={power}
            onWake={() => setPower(null)}
          />
        )}
      </AnimatePresence>
    </>
  )
}

function BarMenu({
  title,
  label,
  onOpenChange,
  children,
}: {
  title: React.ReactNode
  label?: string
  onOpenChange?: (open: boolean) => void
  children: React.ReactNode
}) {
  return (
    <Menu.Root onOpenChange={onOpenChange}>
      <Menu.Trigger aria-label={label} className={TITLE}>
        {title}
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner
          align="start"
          sideOffset={5}
          className="z-50 outline-none"
        >
          <Menu.Popup className={POPUP}>{children}</Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}

function Entries({ items }: { items: MenuEntry[] }) {
  // macOS keeps a check column in any menu that has checkable items, so labels line up
  const checks = items.some(
    (entry) => entry.type === "item" && entry.checked !== undefined
  )

  return items.map((entry, i) => {
    if (entry.type === "separator") {
      return <Menu.Separator key={i} className={SEPARATOR} />
    }

    if (entry.type === "submenu") {
      return (
        <Menu.SubmenuRoot key={entry.label}>
          <Menu.SubmenuTrigger className={ROW}>
            {checks && <span className="size-3.5 shrink-0" />}
            <span className="mr-auto">{entry.label}</span>
            <ChevronRight aria-hidden className="size-3.5 opacity-60" />
          </Menu.SubmenuTrigger>
          <Menu.Portal>
            <Menu.Positioner
              sideOffset={4}
              alignOffset={-4}
              className="z-50 outline-none"
            >
              <Menu.Popup className={POPUP}>
                <Entries items={entry.items} />
              </Menu.Popup>
            </Menu.Positioner>
          </Menu.Portal>
        </Menu.SubmenuRoot>
      )
    }

    const content = (
      <>
        {checks && (
          <Check
            aria-hidden
            className={cn("size-3.5 shrink-0", !entry.checked && "invisible")}
            strokeWidth={2.5}
          />
        )}
        <span className="mr-auto pr-6">{entry.label}</span>
        {entry.shortcut && (
          <span className="tracking-widest opacity-50">{entry.shortcut}</span>
        )}
      </>
    )

    return entry.checked === undefined ? (
      <Menu.Item
        key={i} // window lists can repeat a name
        className={ROW}
        disabled={entry.disabled}
        onClick={entry.onSelect}
      >
        {content}
      </Menu.Item>
    ) : (
      <Menu.CheckboxItem
        key={i} // window lists can repeat a name
        className={ROW}
        disabled={entry.disabled}
        checked={entry.checked}
        onCheckedChange={() => entry.onSelect?.()}
        closeOnClick
      >
        {content}
      </Menu.CheckboxItem>
    )
  })
}

// macOS Help: a search field over the active app's menus, then a way to reach the owner
function HelpMenu({ menus }: { menus: AppMenu[] }) {
  const [query, setQuery] = React.useState("")
  const inputRef = React.useRef<HTMLInputElement>(null)
  const results = searchMenus(menus, query)

  return (
    <BarMenu
      title="Help"
      onOpenChange={(open) => {
        setQuery("")
        // macOS puts the cursor straight into Help's search field
        if (open) {
          requestAnimationFrame(() => inputRef.current?.focus())
        }
      }}
    >
      <div className="px-1.5 pt-0.5 pb-1">
        <input
          ref={inputRef}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          // Keep typing out of the menu's typeahead; arrows and Esc still drive the menu
          onKeyDown={(event) => {
            if (
              !["ArrowDown", "ArrowUp", "Escape", "Tab"].includes(event.key)
            ) {
              event.stopPropagation()
            }
          }}
          placeholder="Search"
          aria-label="Search menus"
          className="h-[22px] w-full rounded-[6px] bg-black/5 px-2 outline-none placeholder:text-neutral-500 focus:ring-2 focus:ring-selection/50 dark:bg-white/10"
        />
      </div>
      {results.map(({ path, item }) => (
        <Menu.Item
          key={[...path, item.label].join("/")}
          className={ROW}
          disabled={item.disabled}
          onClick={item.onSelect}
        >
          <span className="opacity-60">{path.join(" › ")} ›</span>
          {item.label}
        </Menu.Item>
      ))}
      {query.trim() && results.length === 0 && (
        <p className="px-2 py-1 opacity-50">No Results</p>
      )}
      <Menu.Separator className={SEPARATOR} />
      <Menu.Item className={ROW} onClick={() => launchFromDock("contact")}>
        Contact {OWNER.name.split(" ")[0]}
      </Menu.Item>
    </BarMenu>
  )
}

// The battery's menu, as in macOS 26: level, power source, and the Energy Mode of the source in use
function BatteryMenu() {
  const battery = useBattery()
  const source = energySource(battery?.charging ?? null)
  const mode = useSettings()[source]

  return (
    <Popover.Root>
      <Popover.Trigger aria-label="Battery" className={GLYPH}>
        <BatteryPill
          aria-hidden
          level={battery?.level}
          lowPower={mode === "low"}
          className="h-3 w-[25.75px]"
        />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner
          side="bottom"
          align="start"
          sideOffset={5}
          className="z-50 outline-none"
        >
          <Popover.Popup
            className={cn(POPUP, "w-[300px] rounded-[16px] px-1.5 py-2")}
          >
            <div className="flex justify-between px-2">
              <Popover.Title className="font-semibold">Battery</Popover.Title>
              {battery && (
                <span className="text-foreground/50">
                  {Math.round(battery.level * 100)}%
                </span>
              )}
            </div>
            <p className="px-2 pt-1 text-foreground/50">
              Power Source: {battery?.charging ? "Power Adapter" : "Battery"}
            </p>
            <div className={SEPARATOR} />
            <p id="energy-mode" className={HEADING}>
              Energy Mode
            </p>
            <div role="radiogroup" aria-labelledby="energy-mode">
              {(["automatic", "low", "high"] as const).map((id) => (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={mode === id}
                  onClick={() => setSettings({ [source]: id })}
                  className={cn(ITEM, "h-8")}
                >
                  <span
                    className={cn(
                      "flex size-[26px] items-center justify-center rounded-full",
                      mode === id
                        ? "bg-tint text-white"
                        : "bg-black/10 text-foreground/60 dark:bg-white/15"
                    )}
                  >
                    <EnergyGlyph mode={id} className="h-2.5 w-[21px]" />
                  </span>
                  {ENERGY_MODES.find((m) => m.id === id)?.label}
                </button>
              ))}
            </div>
            <div className={SEPARATOR} />
            {/* ponytail: nothing here measures energy, so no app is ever named */}
            <p className={HEADING}>No Apps Using Significant Energy</p>
            <div className={SEPARATOR} />
            <Popover.Close
              className={ITEM}
              onClick={() => {
                showSettingsPane("battery")
                launchFromDock("settings")
              }}
            >
              Battery Settings…
            </Popover.Close>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}

// A row of the battery menu, and its section headings
const ITEM =
  "flex h-6 w-full cursor-default items-center gap-2.5 rounded-[6px] px-2 text-left outline-none select-none hover:bg-black/5 focus-visible:bg-black/5 dark:hover:bg-white/10 dark:focus-visible:bg-white/10"
const HEADING = "px-2 pt-0.5 pb-1 font-semibold text-foreground/50"

// The Energy Mode menu's battery: full for Automatic, nearly empty for Low Power, fast-forward for High Power
function EnergyGlyph({
  mode,
  ...props
}: React.SVGProps<SVGSVGElement> & { mode: EnergyMode }) {
  return (
    <BatteryGlyph
      level={{ automatic: 1, low: 0.2, high: 0 }[mode]}
      {...props}
    >
      {mode === "high" && (
        <path d="M4 3.5 7.5 6 4 8.5zM9.25 3.5 12.75 6 9.25 8.5zM14.5 3.5 18 6l-3.5 2.5z" />
      )}
    </BatteryGlyph>
  )
}

// Tahoe's menu bar battery: a dimmed solid pill filled from the left, with a detached nub (an original drawing,
// not the SF Symbol). Unknown level reads as full; Low Power Mode fills it yellow
function BatteryPill({
  level = 1,
  lowPower,
  ...props
}: React.SVGProps<SVGSVGElement> & { level?: number; lowPower: boolean }) {
  const clip = React.useId()
  return (
    <svg viewBox="0 0 25.75 12" fill="currentColor" {...props}>
      <clipPath id={clip}>
        <rect width="23" height="12" rx="4.5" />
      </clipPath>
      <rect width="23" height="12" rx="4.5" fillOpacity={0.45} />
      <rect
        width={23 * level}
        height="12"
        clipPath={`url(#${clip})`}
        fill={lowPower ? "#f8d849" : undefined}
      />
      <path d="M24 4.25a1.75 1.75 0 0 1 0 3.5z" fillOpacity={0.45} />
    </svg>
  )
}

// macOS Control Center's glyph: two toggles, one with a pill knob, one with a knob filling the track (an original
// drawing, not the SF Symbol)
function ControlCenterGlyph(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 13.4 13.4"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.2}
      {...props}
    >
      <rect x="0.6" y="0.85" width="12.2" height="4.55" rx="2.275" />
      <rect
        x="2.25"
        y="1.75"
        width="4.5"
        height="2.75"
        rx="1.375"
        fill="currentColor"
        stroke="none"
      />
      <rect x="0.6" y="8.1" width="12.2" height="4.55" rx="2.275" />
      <rect
        y="7.5"
        width="7"
        height="5.75"
        rx="2.875"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  )
}

// Siri's menu bar glyph: a ring with a wave that rises on the left and settles low on the right (an original
// drawing, not the SF Symbol)
function SiriGlyph(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 13 13"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      {...props}
    >
      <circle cx="6.5" cy="6.4" r="5.75" />
      <path d="M.8 6.7c1.6-.9 3.2-1 4.6-.4s2.6 1.5 4 1.5 2.1 0 2.7 0" />
    </svg>
  )
}

// The visitor's own time: the server doesn't know their timezone, so it renders nothing and the browser fills it in.
// System Settings can change its language, 24-hour time and time zone
function MenuClock() {
  const minute = React.useSyncExternalStore(
    subscribeMinute,
    currentMinute,
    () => null
  )
  const { locale, timeZone, hour12 } = formatOptions(useSettings())
  return (
    <span className="px-1 tabular-nums">
      {minute === null
        ? null
        : formatMenuClock(new Date(minute * 60_000), locale, timeZone, hour12)}
    </span>
  )
}

export { MenuBar }

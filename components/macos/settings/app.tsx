"use client"

import * as React from "react"
import Image from "next/image"
import {
  Clock,
  Contrast,
  Globe,
  ImageIcon,
  Monitor,
  PanelBottom,
  Search,
  Volume2,
  Wifi,
  type LucideIcon,
} from "lucide-react"

import { OWNER } from "@/components/macos/about-panel"
import { BackForward } from "@/components/macos/capsule"
import { AppearancePane } from "@/components/macos/settings/appearance"
import { BatteryGlyph, BatteryPane } from "@/components/macos/settings/battery"
import { DateTimePane } from "@/components/macos/settings/date-time"
import { DisplaysPane } from "@/components/macos/settings/displays"
import { DockPane } from "@/components/macos/settings/dock"
import { LanguagePane } from "@/components/macos/settings/language"
import { SoundPane } from "@/components/macos/settings/sound"
import { WallpaperPane } from "@/components/macos/settings/wallpaper"
import { WifiPane } from "@/components/macos/settings/wifi"
import { cn } from "@/lib/utils"

// group: the sidebar leaves a gap between groups, like macOS
const PANES: {
  id: string
  label: string
  icon: LucideIcon | typeof BatteryGlyph
  tile: string
  blurb: string
  group: number
}[] = [
  {
    id: "wifi",
    label: "Wi-Fi",
    icon: Wifi,
    tile: "bg-[#0a7cff]",
    blurb: "Choose the network this Mac connects to.",
    group: 0,
  },
  {
    id: "sound",
    label: "Sound",
    icon: Volume2,
    tile: "bg-[#ff2d55]",
    blurb: "Set the output volume and the sound played for alerts.",
    group: 1,
  },
  {
    id: "appearance",
    label: "Appearance",
    icon: Contrast,
    tile: "bg-neutral-800 dark:bg-neutral-600",
    blurb:
      "Choose light or dark mode and the accent colour used for buttons, selections and highlights.",
    group: 2,
  },
  {
    id: "dock",
    label: "Desktop & Dock",
    icon: PanelBottom,
    tile: "bg-neutral-800 dark:bg-neutral-600",
    blurb:
      "Change the size of the Dock, magnify icons under the pointer, or hide it until you need it.",
    group: 2,
  },
  {
    id: "displays",
    label: "Displays",
    icon: Monitor,
    tile: "bg-[#0a7cff]",
    blurb: "Adjust brightness, colour and resolution for the built-in display.",
    group: 2,
  },
  {
    id: "wallpaper",
    label: "Wallpaper",
    icon: ImageIcon,
    tile: "bg-[#32ade6]",
    blurb: "Choose the picture shown behind your windows.",
    group: 2,
  },
  {
    id: "battery",
    label: "Battery",
    icon: BatteryGlyph,
    tile: "bg-[#34c759]",
    blurb:
      "See your battery level and choose how your Mac balances battery life and performance.",
    group: 3,
  },
  {
    id: "language",
    label: "Language & Region",
    icon: Globe,
    tile: "bg-[#0a7cff]",
    blurb:
      "Set the language used for dates, times and numbers across the desktop.",
    group: 4,
  },
  {
    id: "datetime",
    label: "Date & Time",
    icon: Clock,
    tile: "bg-[#0a7cff]",
    blurb: "Set the time zone and clock format shown in the menu bar.",
    group: 4,
  },
]

type History = { stack: string[]; at: number }

const visit = (h: History, id: string): History =>
  h.stack[h.at] === id
    ? h
    : { stack: [...h.stack.slice(0, h.at + 1), id], at: h.at + 1 }

// Where the next Settings window opens; an open one is told by event instead (the battery menu's Battery Settings…)
let pendingPane: string | null = null

function showSettingsPane(id: string) {
  pendingPane = id
  window.dispatchEvent(new CustomEvent("settings-pane", { detail: id }))
}

function SettingsApp() {
  // Back/forward history, like the real System Settings toolbar
  const [history, setHistory] = React.useState<History>(() => ({
    stack: [pendingPane ?? "appearance"],
    at: 0,
  }))
  const [query, setQuery] = React.useState("")
  const pane = history.stack[history.at]
  const current = PANES.find((p) => p.id === pane) ?? PANES[0]
  const shown = PANES.filter((p) =>
    p.label.toLowerCase().includes(query.trim().toLowerCase())
  )

  const go = (id: string) => setHistory((h) => visit(h, id))

  React.useEffect(() => {
    pendingPane = null
    function onPane(event: Event) {
      pendingPane = null
      setHistory((h) => visit(h, (event as CustomEvent<string>).detail))
    }
    window.addEventListener("settings-pane", onPane)
    return () => window.removeEventListener("settings-pane", onPane)
  }, [])
  const step = (by: number) => setHistory((h) => ({ ...h, at: h.at + by }))

  return (
    <div className="flex h-full">
      {/* Translucent sidebar under the traffic lights, like Finder and the real System Settings */}
      <aside className="material-sidebar w-[230px] shrink-0 text-[0.8125rem]">
        <nav
          data-window-drag
          aria-label="Settings"
          className="h-full [scrollbar-width:none] overflow-y-auto px-2.5 pt-[52px] pb-3"
        >
          <label className="mb-3 flex h-7 items-center gap-1.5 rounded-full bg-black/[0.06] px-2.5 shadow-[inset_0_0_0_0.5px_rgb(0_0_0/0.06)] focus-within:ring-2 focus-within:ring-primary/60 dark:bg-white/[0.08] dark:shadow-[inset_0_0_0_0.5px_rgb(255_255_255/0.1)]">
            <Search
              aria-hidden
              className="size-3.5 shrink-0 text-neutral-500"
              strokeWidth={2}
            />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => event.key === "Escape" && setQuery("")}
              placeholder="Search"
              aria-label="Search settings"
              className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-neutral-500"
            />
          </label>

          {/* Where the Apple Account sits: the portfolio's owner */}
          <div className="mb-3 flex items-center gap-2.5 px-1.5 py-1">
            <Image
              src="/avatar/notion-face.png"
              alt=""
              width={40}
              height={40}
              className="size-10 shrink-0 rounded-full bg-white shadow-[inset_0_0_0_0.5px_rgb(0_0_0/0.1)]"
            />
            <span className="min-w-0">
              <span className="block truncate text-[0.875rem] font-semibold">
                {OWNER.name}
              </span>
              <span className="block truncate text-[0.75rem] text-neutral-500 dark:text-neutral-400">
                {OWNER.role}
              </span>
            </span>
          </div>

          {shown.map((p, i) => (
            <button
              key={p.id}
              type="button"
              onClick={() => go(p.id)}
              aria-current={pane === p.id}
              className={cn(
                "flex h-7 w-full items-center gap-2 rounded-lg px-1.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
                i > 0 && p.group !== shown[i - 1].group && "mt-3",
                pane === p.id && "bg-selection text-white"
              )}
            >
              <PaneTile
                pane={p}
                className="size-5 rounded-[5px]"
                iconClassName="size-3.5"
              />
              <span className="truncate">{p.label}</span>
            </button>
          ))}
          {!shown.length && (
            <p className="px-2 py-1 text-neutral-500">No Results</p>
          )}
        </nav>
      </aside>

      <div className="relative min-w-0 flex-1 bg-[#f2f2f4] dark:bg-[#1f1f1f]">
        <header
          data-window-drag
          className="absolute inset-x-0 top-0 z-10 flex h-[52px] items-center bg-[#f2f2f4]/85 px-3 backdrop-blur-md dark:bg-[#1f1f1f]/85"
        >
          <BackForward
            canBack={history.at > 0}
            canForward={history.at < history.stack.length - 1}
            onStep={step}
          />
        </header>
        <div className="h-full overflow-y-auto px-5 pt-[60px] pb-6 text-[0.8125rem]">
          {/* Capped like macOS, so rows don't stretch across a full-screen or zoomed window */}
          <div className="mx-auto max-w-[640px]">
            <section className="mb-4 flex flex-col items-center rounded-xl bg-white px-6 pt-6 pb-5 text-center shadow-[0_0_0_0.5px_rgb(0_0_0/0.08)] dark:bg-white/[0.06] dark:shadow-[inset_0_0_0_0.5px_rgb(255_255_255/0.1)]">
              <PaneTile
                pane={current}
                className="mb-3 size-12 rounded-xl"
                iconClassName="size-7"
              />
              <h2 className="text-[1.375rem] font-bold">{current.label}</h2>
              <p className="mt-1 text-pretty text-neutral-500 dark:text-neutral-400">
                {current.blurb}
              </p>
            </section>
            {pane === "wifi" && <WifiPane />}
            {pane === "sound" && <SoundPane />}
            {pane === "appearance" && <AppearancePane />}
            {pane === "dock" && <DockPane />}
            {pane === "displays" && <DisplaysPane />}
            {pane === "wallpaper" && <WallpaperPane />}
            {pane === "battery" && <BatteryPane />}
            {pane === "language" && <LanguagePane />}
            {pane === "datetime" && <DateTimePane />}
          </div>
        </div>
      </div>
    </div>
  )
}

function PaneTile({
  pane,
  className,
  iconClassName,
}: {
  pane: (typeof PANES)[number]
  className: string
  iconClassName: string
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center text-white",
        pane.tile,
        className
      )}
    >
      <pane.icon className={iconClassName} strokeWidth={2} />
    </span>
  )
}

export { SettingsApp, showSettingsPane }

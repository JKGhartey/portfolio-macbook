"use client"

import * as React from "react"
import Image from "next/image"
import { Clock, Globe, ImageIcon, SunMedium, type LucideIcon } from "lucide-react"
import { useTheme } from "next-themes"

import { List, ListRow, Navigation, Screen, Tile } from "@/components/ios/nav"
import { OWNER } from "@/components/macos/about-panel"
import { DateTimePane, Group, LanguagePane, THUMBS, WallpaperPane } from "@/components/macos/settings"
import { cn } from "@/lib/utils"

// The System Settings panes that make sense on a phone, under iOS's names. They read and write the same settings
// (lib/settings.ts), so a choice made here shows up on the Mac too. Accent colour and the Dock have no iOS equivalent
const PANES: { id: string; label: string; icon: LucideIcon; tile: string; pane: () => React.ReactNode; group: number }[] = [
  { id: "display", label: "Display & Brightness", icon: SunMedium, tile: "bg-[#0a7cff]", pane: () => <DisplayPane />, group: 0 },
  { id: "wallpaper", label: "Wallpaper", icon: ImageIcon, tile: "bg-[#32ade6]", pane: () => <WallpaperPane />, group: 0 },
  { id: "language", label: "Language & Region", icon: Globe, tile: "bg-[#0a7cff]", pane: () => <LanguagePane />, group: 1 },
  { id: "datetime", label: "Date & Time", icon: Clock, tile: "bg-[#8e8e93]", pane: () => <DateTimePane />, group: 1 },
]

function SettingsApp({ split }: { split: boolean }) {
  const [paneId, setPaneId] = React.useState<string | null>(split ? "display" : null)
  const pane = PANES.find((p) => p.id === paneId) ?? null

  const list = (
    <Screen title="Settings">
      {/* Where the Apple Account sits: the portfolio's owner */}
      <List>
        <li className="flex items-center gap-3 px-4 py-2.5">
          <Image
            src="/avatar/notion-face.png"
            alt=""
            width={60}
            height={60}
            className="size-[60px] shrink-0 rounded-full bg-white shadow-[inset_0_0_0_0.5px_rgb(0_0_0/0.1)]"
          />
          <span className="min-w-0">
            <span className="block truncate text-[1.25rem] font-semibold">{OWNER.name}</span>
            <span className="block truncate text-[0.875rem] text-neutral-500 dark:text-neutral-400">{OWNER.role}</span>
          </span>
        </li>
      </List>
      {[0, 1].map((group) => (
        <List key={group}>
          {PANES.filter((p) => p.group === group).map((p) => (
            <ListRow
              key={p.id}
              label={p.label}
              selected={split && p.id === paneId}
              onSelect={() => setPaneId(p.id)}
              leading={<Tile icon={p.icon} className={p.tile} />}
            />
          ))}
        </List>
      ))}
    </Screen>
  )

  const detail = pane && (
    <Screen title={pane.label} back={split ? undefined : "Settings"} onBack={() => setPaneId(null)}>
      {/* The Mac panes' rows, at iOS's text size */}
      <div className="text-[1.0625rem] [&_select]:h-8 [&_select]:text-[1rem]">{pane.pane()}</div>
    </Screen>
  )

  return <Navigation split={split} list={list} detail={detail} detailKey={paneId} />
}

// iOS's Light / Dark pair plus Automatic, as tiny phones under radio circles
function DisplayPane() {
  const { theme, setTheme } = useTheme()

  return (
    <>
      <h2 id="ios-appearance" className="mb-1.5 px-4 text-[0.8125rem] font-semibold text-neutral-500 dark:text-neutral-400">
        Appearance
      </h2>
      <Group>
      <div role="radiogroup" aria-labelledby="ios-appearance" className="flex justify-around pt-4 pb-4">
        {THUMBS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={theme === t.id}
            onClick={() => setTheme(t.id)}
            className="group flex flex-col items-center gap-2 outline-none"
          >
            <span
              className={cn(
                "relative h-[104px] w-[52px] overflow-hidden rounded-[12px] shadow-[0_0_0_0.5px_rgb(0_0_0/0.25)] group-focus-visible:ring-2 group-focus-visible:ring-tint",
                t.art
              )}
            >
              <span className="absolute inset-x-2 top-3 grid grid-cols-3 gap-1">
                {Array.from({ length: 9 }, (_, i) => (
                  <span key={i} className="aspect-square rounded-[3px] bg-tint/70" />
                ))}
              </span>
            </span>
            <span className="text-[0.9375rem]">{t.label}</span>
            <span
              aria-hidden
              className={cn(
                "flex size-[22px] items-center justify-center rounded-full",
                theme === t.id ? "bg-tint" : "shadow-[inset_0_0_0_1.5px_rgb(0_0_0/0.2)] dark:shadow-[inset_0_0_0_1.5px_rgb(255_255_255/0.3)]"
              )}
            >
              {theme === t.id && <span className="size-2 rounded-full bg-white" />}
            </span>
          </button>
        ))}
      </div>
      </Group>
    </>
  )
}

export { SettingsApp }

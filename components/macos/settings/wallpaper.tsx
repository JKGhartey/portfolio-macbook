"use client"

import { Group, Note } from "@/components/macos/settings/controls"
import { useSettings } from "@/components/macos/settings/hooks"
import { setSettings, WALLPAPERS } from "@/lib/settings"
import { cn } from "@/lib/utils"

// Each thumbnail is the wallpaper itself; Sonoma shows its light and dark frames side by side
const WALLPAPER_ART: Record<(typeof WALLPAPERS)[number]["id"], string> = {
  dynamic:
    "bg-[url(/wallpapers/sonoma-light.webp)] after:absolute after:inset-0 after:bg-[url(/wallpapers/sonoma-dark.webp)] after:bg-cover after:bg-center after:[clip-path:inset(0_0_0_50%)]",
  light: "bg-[url(/wallpapers/sonoma-light.webp)]",
  dark: "bg-[url(/wallpapers/sonoma-dark.webp)]",
  gradient: "wallpaper-gradient",
}

function WallpaperPane() {
  const { wallpaper } = useSettings()

  return (
    <>
      <Group>
        <div
          role="radiogroup"
          aria-label="Wallpaper"
          className="grid grid-cols-2 gap-3 py-3 sm:grid-cols-4"
        >
          {WALLPAPERS.map((w) => (
            <button
              key={w.id}
              type="button"
              role="radio"
              aria-checked={wallpaper === w.id}
              onClick={() => setSettings({ wallpaper: w.id })}
              className="group flex flex-col items-center gap-1.5 outline-none"
            >
              <span
                className={cn(
                  "relative aspect-[16/10] w-full overflow-hidden rounded-md bg-cover bg-center shadow-[0_0_0_0.5px_rgb(0_0_0/0.25)] group-focus-visible:ring-2 group-focus-visible:ring-primary/60",
                  WALLPAPER_ART[w.id],
                  wallpaper === w.id && "ring-[3px] ring-tint"
                )}
              />
              <span
                className={cn(
                  "text-[0.6875rem]",
                  wallpaper === w.id
                    ? "font-semibold"
                    : "text-neutral-500 dark:text-neutral-400"
                )}
              >
                {w.label}
              </span>
            </button>
          ))}
        </div>
      </Group>
      <Note>
        Sonoma switches between its light and dark frames with your appearance.
      </Note>
    </>
  )
}

export { WallpaperPane }

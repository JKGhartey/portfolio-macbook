"use client"

import { useTheme } from "next-themes"

import { Group, Row, Note } from "@/components/macos/settings/controls"
import { useSettings } from "@/components/macos/settings/hooks"
import { ACCENTS, setSettings } from "@/lib/settings"
import { cn } from "@/lib/utils"

const THUMBS = [
  {
    id: "system",
    label: "Auto",
    art: "bg-[linear-gradient(90deg,#e9eef5_50%,#2b2f38_50%)]",
  },
  { id: "light", label: "Light", art: "bg-[#e9eef5]" },
  { id: "dark", label: "Dark", art: "bg-[#2b2f38]" },
]

function AppearancePane() {
  const { theme, setTheme } = useTheme()
  const { accent } = useSettings()

  return (
    <>
      <Group>
        <Row label="Appearance" id="appearance">
          <div
            role="radiogroup"
            aria-labelledby="appearance"
            className="flex gap-4 py-2"
          >
            {THUMBS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="radio"
                aria-checked={theme === t.id}
                onClick={() => setTheme(t.id)}
                className="group flex flex-col items-center gap-1 outline-none"
              >
                {/* A tiny desktop with a window on it, like the macOS thumbnails */}
                <span
                  className={cn(
                    "relative h-[44px] w-[66px] overflow-hidden rounded-md shadow-[0_0_0_0.5px_rgb(0_0_0/0.25)] group-focus-visible:ring-2 group-focus-visible:ring-primary/60",
                    t.art,
                    theme === t.id && "ring-[3px] ring-tint"
                  )}
                >
                  <span className="absolute top-2 left-2 h-6 w-9 rounded-[3px] bg-white/90 shadow-sm" />
                  <span className="absolute top-2 left-2 h-1.5 w-9 rounded-t-[3px] bg-tint" />
                </span>
                <span
                  className={cn(
                    "text-[0.6875rem]",
                    theme === t.id
                      ? "font-semibold"
                      : "text-neutral-500 dark:text-neutral-400"
                  )}
                >
                  {t.label}
                </span>
              </button>
            ))}
          </div>
        </Row>
        <Row label="Accent colour" id="accent">
          <div className="flex flex-col items-end gap-1 py-2">
            <div
              role="radiogroup"
              aria-labelledby="accent"
              className="flex gap-2"
            >
              {ACCENTS.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  role="radio"
                  aria-checked={accent === a.id}
                  aria-label={a.label}
                  onClick={() => setSettings({ accent: a.id })}
                  style={{ backgroundColor: a.swatch }}
                  className="flex size-[18px] items-center justify-center rounded-full shadow-[inset_0_0_0_0.5px_rgb(0_0_0/0.2)] outline-none focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-1"
                >
                  {accent === a.id && (
                    <span className="size-1.5 rounded-full bg-white" />
                  )}
                </button>
              ))}
            </div>
            <span className="text-[0.6875rem] text-neutral-500 dark:text-neutral-400">
              {ACCENTS.find((a) => a.id === accent)?.label}
            </span>
          </div>
        </Row>
      </Group>
      <Note>
        Press D anywhere on the desktop to switch between Light and Dark.
      </Note>
    </>
  )
}

export { AppearancePane, THUMBS }

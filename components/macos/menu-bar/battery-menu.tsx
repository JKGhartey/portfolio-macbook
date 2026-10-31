import * as React from "react"
import { Popover } from "@base-ui/react/popover"

import { launchFromDock } from "@/components/macos/dock"
import {
  BatteryGlyph,
  showSettingsPane,
  useBattery,
  useSettings,
} from "@/components/macos/settings"
import {
  ENERGY_MODES,
  energySource,
  setSettings,
  type EnergyMode,
} from "@/lib/settings"
import { cn } from "@/lib/utils"

import { GLYPH, POPUP, SEPARATOR } from "./styles"

// A row of the battery menu, and its section headings
const ITEM =
  "flex h-6 w-full cursor-default items-center gap-2.5 rounded-[6px] px-2 text-left outline-none select-none hover:bg-black/5 focus-visible:bg-black/5 dark:hover:bg-white/10 dark:focus-visible:bg-white/10"
const HEADING = "px-2 pt-0.5 pb-1 font-semibold text-foreground/50"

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
            {/* Trade-off: nothing here measures energy, so no app is ever named */}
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

export { BatteryMenu }

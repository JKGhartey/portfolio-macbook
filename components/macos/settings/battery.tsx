"use client"

import * as React from "react"

import { Select } from "@/components/macos/select"
import { BatteryUsage } from "@/components/macos/settings/battery-usage"
import { Group, Row } from "@/components/macos/settings/controls"
import { useSettings, useBattery } from "@/components/macos/settings/hooks"
import { ENERGY_MODES, type EnergyMode, setSettings } from "@/lib/settings"

// Apple's battery: a dimmed rounded body and nub, filled to the level (an original drawing, not the SF Symbol)
function BatteryGlyph({
  level = 1,
  children,
  ...props
}: React.SVGProps<SVGSVGElement> & { level?: number }) {
  return (
    <svg viewBox="0 0 25 12" fill="currentColor" {...props}>
      <rect
        x="0.5"
        y="0.5"
        width="21"
        height="11"
        rx="3"
        fill="none"
        stroke="currentColor"
        strokeWidth={1}
        strokeOpacity={0.4}
      />
      <path d="M23 4a2 2 0 0 1 0 4z" fillOpacity={0.4} />
      <rect x="2" y="2" width={18 * level} height="8" rx="1.5" />
      {children}
    </svg>
  )
}

function BatteryPane() {
  const battery = useBattery()

  return (
    <>
      <Group>
        <Row label="Battery Level">
          <span className="text-neutral-500 dark:text-neutral-400">
            {battery ? `${Math.round(battery.level * 100)}%` : "Unknown"}
          </span>
        </Row>
        <Row label="Battery Health">
          <span className="text-neutral-500 dark:text-neutral-400">Normal</span>
        </Row>
        {battery && (
          <Row label="Charging">
            <span className="text-neutral-500 dark:text-neutral-400">
              {battery.charging ? "Yes" : "No"}
            </span>
          </Row>
        )}
      </Group>
      <h3 className="mt-6 px-1 text-[0.9375rem] font-bold">Energy Mode</h3>
      <p className="mb-2.5 px-1 text-pretty text-neutral-500 dark:text-neutral-400">
        Your Mac can optimise either its battery usage with Low Power Mode or
        its performance in resource-intensive tasks with High Power Mode.
      </p>
      <Group>
        <EnergyRow source="energyBattery" label="On battery" />
        <EnergyRow source="energyAdapter" label="On power adapter" />
      </Group>
      <BatteryUsage
        level={battery?.level ?? 0.62}
        charging={battery?.charging ?? false}
      />
    </>
  )
}

function EnergyRow({
  source,
  label,
}: {
  source: "energyBattery" | "energyAdapter"
  label: string
}) {
  const mode = useSettings()[source]
  return (
    <Row
      label={label}
      id={source}
      detail={ENERGY_MODES.find((m) => m.id === mode)?.detail}
    >
      <Select
        aria-labelledby={source}
        value={mode}
        onChange={(event) =>
          setSettings({ [source]: event.target.value as EnergyMode })
        }
      >
        {ENERGY_MODES.map((m) => (
          <option key={m.id} value={m.id}>
            {m.label}
          </option>
        ))}
      </Select>
    </Row>
  )
}

export { BatteryGlyph, BatteryPane }

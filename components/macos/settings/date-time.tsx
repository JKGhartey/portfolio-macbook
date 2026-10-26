"use client"

import * as React from "react"

import { Select } from "@/components/macos/select"
import { Switch, Group, Row, Note } from "@/components/macos/settings/controls"
import { useSettings } from "@/components/macos/settings/hooks"
import { setSettings } from "@/lib/settings"

function DateTimePane() {
  const settings = useSettings()
  const browserZone = Intl.DateTimeFormat().resolvedOptions().timeZone
  // With no choice made, the switch shows what the language already uses
  const localeUses24 = !new Intl.DateTimeFormat(settings.locale || undefined, {
    hour: "numeric",
  }).resolvedOptions().hour12
  const hour24 = settings.hour24 ?? localeUses24
  const zones = React.useMemo(() => Intl.supportedValuesOf("timeZone"), [])

  return (
    <>
      <Group>
        <Row label="24-hour time" id="hour24">
          <Switch
            labelledBy="hour24"
            checked={hour24}
            onChange={(on) => setSettings({ hour24: on })}
          />
        </Row>
        <Row label="Time zone" id="timezone">
          <Select
            aria-labelledby="timezone"
            value={settings.timeZone}
            onChange={(event) => setSettings({ timeZone: event.target.value })}
          >
            <option value="">
              Automatic ({browserZone.replaceAll("_", " ")})
            </option>
            {zones.map((zone) => (
              <option key={zone} value={zone}>
                {zone.replaceAll("_", " ")}
              </option>
            ))}
          </Select>
        </Row>
      </Group>
      <Note>The clocks across the portfolio use these settings.</Note>
    </>
  )
}

export { DateTimePane }

"use client"

import { Select } from "@/components/macos/select"
import { Group, Row, Note } from "@/components/macos/settings/controls"
import { useSettings } from "@/components/macos/settings/hooks"
import { formatOptions, LANGUAGES, setSettings } from "@/lib/settings"

function LanguagePane() {
  const settings = useSettings()
  const { locale, timeZone, hour12 } = formatOptions(settings)
  const sample = new Date()

  return (
    <>
      <Group>
        <Row label="Language" id="language">
          <Select
            aria-labelledby="language"
            value={settings.locale}
            onChange={(event) => setSettings({ locale: event.target.value })}
          >
            <option value="">Automatic</option>
            {LANGUAGES.map((l) => (
              <option key={l.id} value={l.id}>
                {l.label}
              </option>
            ))}
          </Select>
        </Row>
      </Group>
      <Group>
        <Row label="Date">
          <span className="text-neutral-500 dark:text-neutral-400">
            {new Intl.DateTimeFormat(locale, {
              dateStyle: "full",
              timeZone,
            }).format(sample)}
          </span>
        </Row>
        <Row label="Time">
          <span className="text-neutral-500 dark:text-neutral-400">
            {new Intl.DateTimeFormat(locale, {
              timeStyle: "short",
              timeZone,
              hour12,
            }).format(sample)}
          </span>
        </Row>
        <Row label="Numbers">
          <span className="text-neutral-500 dark:text-neutral-400">
            {new Intl.NumberFormat(locale).format(1234567.89)}
          </span>
        </Row>
      </Group>
      <Note>
        Dates and times across the portfolio follow this language. The portfolio
        itself is written in English.
      </Note>
    </>
  )
}

export { LanguagePane }

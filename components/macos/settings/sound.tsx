"use client"

import { Select } from "@/components/macos/select"
import {
  Group,
  Note,
  Row,
  Slider,
  Switch,
} from "@/components/macos/settings/controls"
import { usePretend } from "@/components/macos/settings/hooks"

const ALERT_SOUNDS = [
  "Boop",
  "Breeze",
  "Bubble",
  "Crystal",
  "Funky",
  "Heroine",
  "Jump",
  "Mezzo",
  "Pebble",
  "Pluck",
  "Pong",
  "Sonar",
  "Sonumi",
  "Submerge",
]

function SoundPane() {
  const [alert, setAlert] = usePretend("sound-alert", "Boop")
  const [alertVolume, setAlertVolume] = usePretend("sound-alert-volume", 75)
  const [startup, setStartup] = usePretend("sound-startup", true)
  const [feedback, setFeedback] = usePretend("sound-feedback", false)
  const [volume, setVolume] = usePretend("sound-volume", 60)
  const [muted, setMuted] = usePretend("sound-muted", false)

  return (
    <>
      <Group>
        <Row label="Alert sound" id="alert-sound">
          <Select
            aria-labelledby="alert-sound"
            value={alert}
            onChange={(event) => setAlert(event.target.value)}
          >
            {ALERT_SOUNDS.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </Select>
        </Row>
        <Row label="Alert volume" id="alert-volume">
          <Slider
            aria-labelledby="alert-volume"
            value={alertVolume}
            onChange={(event) => setAlertVolume(Number(event.target.value))}
          />
        </Row>
        <Row label="Play sound on startup" id="startup-sound">
          <Switch
            labelledBy="startup-sound"
            checked={startup}
            onChange={setStartup}
          />
        </Row>
        <Row label="Play feedback when volume is changed" id="volume-feedback">
          <Switch
            labelledBy="volume-feedback"
            checked={feedback}
            onChange={setFeedback}
          />
        </Row>
      </Group>
      <Group>
        <Row label="Output volume" id="output-volume">
          <Slider
            aria-labelledby="output-volume"
            value={muted ? 0 : volume}
            onChange={(event) => {
              setVolume(Number(event.target.value))
              setMuted(false)
            }}
          />
        </Row>
        <Row label="Mute" id="mute">
          <Switch labelledBy="mute" checked={muted} onChange={setMuted} />
        </Row>
      </Group>
      <Note>
        This portfolio is silent. The sliders are here for the feel of it.
      </Note>
    </>
  )
}

export { SoundPane }

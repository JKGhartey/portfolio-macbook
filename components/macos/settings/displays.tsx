"use client"

import { Select } from "@/components/macos/select"
import {
  Group,
  Row,
  Slider,
  Switch,
} from "@/components/macos/settings/controls"
import { usePretend } from "@/components/macos/settings/hooks"

function DisplaysPane() {
  const [brightness, setBrightness] = usePretend("display-brightness", 80)
  const [auto, setAuto] = usePretend("display-auto", true)
  const [trueTone, setTrueTone] = usePretend("display-true-tone", true)
  const [resolution, setResolution] = usePretend(
    "display-resolution",
    "default"
  )
  const [nightShift, setNightShift] = usePretend("display-night-shift", "off")

  return (
    <>
      <Group>
        <Row label="Resolution" id="resolution">
          <Select
            aria-labelledby="resolution"
            value={resolution}
            onChange={(event) => setResolution(event.target.value)}
          >
            <option value="larger">Larger Text</option>
            <option value="default">Default</option>
            <option value="space">More Space</option>
          </Select>
        </Row>
        <Row label="Brightness" id="brightness">
          <Slider
            aria-labelledby="brightness"
            value={brightness}
            onChange={(event) => setBrightness(Number(event.target.value))}
          />
        </Row>
        <Row label="Automatically adjust brightness" id="auto-brightness">
          <Switch
            labelledBy="auto-brightness"
            checked={auto}
            onChange={setAuto}
          />
        </Row>
        <Row label="True Tone" id="true-tone">
          <Switch
            labelledBy="true-tone"
            checked={trueTone}
            onChange={setTrueTone}
          />
        </Row>
      </Group>
      <Group>
        <Row label="Night Shift" id="night-shift">
          <Select
            aria-labelledby="night-shift"
            value={nightShift}
            onChange={(event) => setNightShift(event.target.value)}
          >
            <option value="off">Off</option>
            <option value="sunset">Sunset to Sunrise</option>
            <option value="custom">Custom</option>
          </Select>
        </Row>
      </Group>
    </>
  )
}

export { DisplaysPane }

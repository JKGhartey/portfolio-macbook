"use client"

import {
  Group,
  Note,
  PushButton,
  Row,
  Slider,
  Switch,
} from "@/components/macos/settings/controls"
import { useSettings } from "@/components/macos/settings/hooks"
import { resetDock } from "@/lib/dock-order"
import { DOCK_SIZE, setSettings } from "@/lib/settings"

function DockPane() {
  const { dockSize, magnification, autohide } = useSettings()

  return (
    <>
      <Group>
        <Row label="Size" id="dock-size">
          <Slider
            aria-labelledby="dock-size"
            min={DOCK_SIZE.min}
            max={DOCK_SIZE.max}
            value={dockSize}
            onChange={(event) =>
              setSettings({ dockSize: Number(event.target.value) })
            }
            ends={["Small", "Large"]}
          />
        </Row>
        <Row label="Magnification" id="magnification">
          <Switch
            labelledBy="magnification"
            checked={magnification}
            onChange={(on) => setSettings({ magnification: on })}
          />
        </Row>
        <Row label="Automatically hide and show the Dock" id="autohide">
          <Switch
            labelledBy="autohide"
            checked={autohide}
            onChange={(on) => setSettings({ autohide: on })}
          />
        </Row>
      </Group>
      <Group>
        <Row label="Apps in the Dock">
          <PushButton onClick={resetDock}>Reset Dock</PushButton>
        </Row>
      </Group>
      <Note>
        Reset Dock puts back any apps you removed and restores the original
        order.
      </Note>
    </>
  )
}

export { DockPane }

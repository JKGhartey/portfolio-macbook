"use client"

import { Check, Lock, Wifi } from "lucide-react"

import { Select } from "@/components/macos/select"
import {
  Group,
  PushButton,
  Row,
  Switch,
} from "@/components/macos/settings/controls"
import { usePretend } from "@/components/macos/settings/hooks"

const NETWORKS = [
  "Jerome's Wi-Fi",
  "Adenta Fibre",
  "MTN Turbo 5G",
  "Vodafone Home",
  "Kofi's iPhone",
]

function WifiPane() {
  const [on, setOn] = usePretend("wifi", true)
  const [network, setNetwork] = usePretend("wifi-network", NETWORKS[0])
  const [ask, setAsk] = usePretend("wifi-ask", "notify")

  return (
    <>
      <Group>
        <Row label="Wi-Fi" id="wifi">
          <Switch labelledBy="wifi" checked={on} onChange={setOn} />
        </Row>
        {on && (
          <Row label={network}>
            <span className="flex items-center gap-1.5 text-neutral-500 dark:text-neutral-400">
              <Check
                aria-hidden
                className="size-3.5 text-tint"
                strokeWidth={2.5}
              />
              Connected
              <Lock aria-hidden className="size-3" strokeWidth={2} />
              <Wifi aria-hidden className="size-3.5" strokeWidth={2} />
            </span>
          </Row>
        )}
      </Group>
      {on && (
        <>
          <p className="mb-1.5 px-1 text-[0.6875rem] font-semibold text-neutral-500 dark:text-neutral-400">
            Other Networks
          </p>
          <Group>
            {NETWORKS.filter((n) => n !== network).map((n) => (
              <Row key={n} label={n}>
                <span className="flex items-center gap-2 text-neutral-500 dark:text-neutral-400">
                  <Lock aria-hidden className="size-3" strokeWidth={2} />
                  <Wifi aria-hidden className="size-3.5" strokeWidth={2} />
                  <PushButton onClick={() => setNetwork(n)}>Connect</PushButton>
                </span>
              </Row>
            ))}
          </Group>
        </>
      )}
      <Group>
        <Row label="Ask to join networks" id="wifi-ask">
          <Select
            aria-labelledby="wifi-ask"
            value={ask}
            onChange={(event) => setAsk(event.target.value)}
          >
            <option value="off">Off</option>
            <option value="notify">Notify</option>
            <option value="ask">Ask</option>
          </Select>
        </Row>
      </Group>
    </>
  )
}

export { WifiPane }

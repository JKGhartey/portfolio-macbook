"use client"

import * as React from "react"

import { DEFAULTS, getSettings, subscribeSettings } from "@/lib/settings"

// The server can't read the visitor's storage, so it renders the defaults and the browser fills in theirs
function useSettings() {
  return React.useSyncExternalStore(
    subscribeSettings,
    getSettings,
    () => DEFAULTS
  )
}

// Paints the accent, wallpaper and Dock hiding on <html> for globals.css. Defaults need no attribute
// Trade-off: applied after hydration, so a non-default accent or wallpaper flashes on load; an inline head script fixes it if it shows
function useApplySettings() {
  const { accent, wallpaper, autohide } = useSettings()
  React.useEffect(() => {
    const root = document.documentElement
    const mark = (name: string, value: string | undefined) => {
      if (value === undefined) {
        delete root.dataset[name]
      } else {
        root.dataset[name] = value
      }
    }
    mark("accent", accent === "blue" ? undefined : accent)
    mark("wallpaper", wallpaper === "dynamic" ? undefined : wallpaper)
    mark("dockAutohide", autohide ? "" : undefined)
  }, [accent, wallpaper, autohide])
}

// The pretend panes (Wi-Fi, Sound, Displays, most of Battery) change nothing on the page. Their values only need to
// survive switching panes, so they live in memory until reload
const pretend = new Map<string, unknown>()

function usePretend<T>(key: string, initial: T) {
  const [value, setValue] = React.useState<T>(() =>
    pretend.has(key) ? (pretend.get(key) as T) : initial
  )
  const set = (next: T) => {
    pretend.set(key, next)
    setValue(next)
  }
  return [value, set] as const
}

type BatteryManager = EventTarget & { level: number; charging: boolean }

// The visitor's real battery where the browser shares it (Chromium); null elsewhere
function useBattery() {
  const [battery, setBattery] = React.useState<{
    level: number
    charging: boolean
  } | null>(null)
  React.useEffect(() => {
    const getBattery = (
      navigator as Navigator & { getBattery?: () => Promise<BatteryManager> }
    ).getBattery
    let manager: BatteryManager | undefined
    let cancelled = false
    const read = () =>
      manager &&
      setBattery({ level: manager.level, charging: manager.charging })
    getBattery
      ?.call(navigator)
      .then((m) => {
        if (cancelled) {
          return
        }
        manager = m
        read()
        m.addEventListener("levelchange", read)
        m.addEventListener("chargingchange", read)
      })
      .catch(() => {})
    return () => {
      cancelled = true
      manager?.removeEventListener("levelchange", read)
      manager?.removeEventListener("chargingchange", read)
    }
  }, [])
  return battery
}

export { useApplySettings, useBattery, usePretend, useSettings }

// The visitor's System Settings live only in their own browser, like the Dock order; never shared or sent anywhere
const KEY = "settings"

// macOS accent colours; the swatch is the light-mode tint. globals.css paints each one ([data-accent])
const ACCENTS = [
  { id: "blue", label: "Blue", swatch: "#007AFF" },
  { id: "purple", label: "Purple", swatch: "#A550A7" },
  { id: "pink", label: "Pink", swatch: "#F74F9E" },
  { id: "red", label: "Red", swatch: "#FF5257" },
  { id: "orange", label: "Orange", swatch: "#F7821B" },
  { id: "yellow", label: "Yellow", swatch: "#FFC600" },
  { id: "green", label: "Green", swatch: "#62BA46" },
  { id: "graphite", label: "Graphite", swatch: "#8C8C8C" },
] as const

// Each language names itself, like macOS. It sets the locale for dates and times; the portfolio's own text stays English
const LANGUAGES = [
  { id: "en-US", label: "English (US)" },
  { id: "en-GB", label: "English (UK)" },
  { id: "fr-FR", label: "Français" },
  { id: "de-DE", label: "Deutsch" },
  { id: "es-ES", label: "Español" },
  { id: "pt-BR", label: "Português (Brasil)" },
  { id: "it-IT", label: "Italiano" },
  { id: "ja-JP", label: "日本語" },
  { id: "zh-CN", label: "简体中文" },
  { id: "ko-KR", label: "한국어" },
] as const

// Built from the two Sonoma frames and the phone layout's gradient; "dynamic" follows Light/Dark like macOS
const WALLPAPERS = [
  { id: "dynamic", label: "Sonoma" },
  { id: "light", label: "Sonoma Light" },
  { id: "dark", label: "Sonoma Dark" },
  { id: "gradient", label: "Gradient" },
] as const

// Battery ▸ Energy Mode, one choice per power source as in macOS 26. Browsers never say whether the device is in
// Low Power Mode, so these are the visitor's own choices
const ENERGY_MODES = [
  {
    id: "low",
    label: "Low Power",
    detail:
      "Your Mac will reduce energy usage to increase battery life and operate more quietly.",
  },
  {
    id: "automatic",
    label: "Automatic",
    detail:
      "Your Mac will automatically choose the best level of performance and energy usage.",
  },
  {
    id: "high",
    label: "High Power",
    detail:
      "Your Mac will maximise performance in resource-intensive tasks. Its fans may run faster and it may be louder.",
  },
] as const

// Dock icon size in px, without magnification
const DOCK_SIZE = { min: 32, max: 64 }

type EnergyMode = (typeof ENERGY_MODES)[number]["id"]

type Settings = {
  accent: (typeof ACCENTS)[number]["id"]
  locale: string // "" follows the browser
  hour24: boolean | null // null follows the locale
  timeZone: string // "" follows the browser
  wallpaper: (typeof WALLPAPERS)[number]["id"]
  dockSize: number
  magnification: boolean
  autohide: boolean
  energyBattery: EnergyMode
  energyAdapter: EnergyMode
}

const DEFAULTS: Settings = {
  accent: "blue",
  locale: "",
  hour24: null,
  timeZone: "",
  wallpaper: "dynamic",
  dockSize: 48,
  magnification: true,
  autohide: false,
  energyBattery: "automatic",
  energyAdapter: "automatic",
}

function validZone(timeZone: string) {
  try {
    new Intl.DateTimeFormat(undefined, { timeZone })
    return true
  } catch {
    return false
  }
}

// Anything unknown or malformed in storage falls back to its default, so a bad value can't break the clock
function restoreSettings(saved: unknown): Settings {
  const s = (saved && typeof saved === "object" ? saved : {}) as Record<
    string,
    unknown
  >
  const accent = ACCENTS.find((a) => a.id === s.accent)
  const wallpaper = WALLPAPERS.find((w) => w.id === s.wallpaper)
  const energy = (mode: unknown) =>
    ENERGY_MODES.find((m) => m.id === mode)?.id ?? "automatic"
  const dockSize = Number.isFinite(s.dockSize)
    ? Math.round(s.dockSize as number)
    : NaN
  return {
    accent: accent ? accent.id : DEFAULTS.accent,
    locale: LANGUAGES.some((l) => l.id === s.locale)
      ? (s.locale as string)
      : "",
    hour24: typeof s.hour24 === "boolean" ? s.hour24 : null,
    timeZone:
      typeof s.timeZone === "string" && s.timeZone && validZone(s.timeZone)
        ? s.timeZone
        : "",
    wallpaper: wallpaper ? wallpaper.id : DEFAULTS.wallpaper,
    dockSize:
      dockSize >= DOCK_SIZE.min && dockSize <= DOCK_SIZE.max
        ? dockSize
        : DEFAULTS.dockSize,
    magnification:
      typeof s.magnification === "boolean"
        ? s.magnification
        : DEFAULTS.magnification,
    autohide: typeof s.autohide === "boolean" ? s.autohide : DEFAULTS.autohide,
    energyBattery: energy(s.energyBattery),
    energyAdapter: energy(s.energyAdapter),
  }
}

// Which Energy Mode setting is in play: the power source in use. charging is null where the browser doesn't share
// it; that reads as on battery, like the menu bar's battery does
function energySource(charging: boolean | null) {
  return charging ? "energyAdapter" : "energyBattery"
}

// What Intl needs to format a date the visitor's way; undefined leaves each choice to the browser
const formatOptions = (s: Settings) => ({
  locale: s.locale || undefined,
  timeZone: s.timeZone || undefined,
  hour12: s.hour24 === null ? undefined : !s.hour24,
})

let current: Settings | null = null
const listeners = new Set<() => void>()

// try/catch: storage can be blocked (private mode, disabled site data); the settings then last until reload
function getSettings(): Settings {
  if (!current) {
    try {
      current = restoreSettings(JSON.parse(localStorage.getItem(KEY) ?? "null"))
    } catch {
      current = DEFAULTS
    }
  }
  return current
}

function setSettings(change: Partial<Settings>) {
  current = { ...getSettings(), ...change }
  try {
    localStorage.setItem(KEY, JSON.stringify(current))
  } catch {}
  listeners.forEach((listener) => listener())
}

function subscribeSettings(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export {
  ACCENTS,
  DEFAULTS,
  DOCK_SIZE,
  formatOptions,
  getSettings,
  LANGUAGES,
  ENERGY_MODES,
  type EnergyMode,
  energySource,
  restoreSettings,
  setSettings,
  subscribeSettings,
  type Settings,
  WALLPAPERS,
}

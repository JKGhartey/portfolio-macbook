// System Settings, one file per pane. The iOS/iPadOS Settings app (components/ios/settings-app.tsx) reuses the
// panes that make sense on a phone
export { SettingsApp, showSettingsPane } from "@/components/macos/settings/app"
export { THUMBS } from "@/components/macos/settings/appearance"
export { BatteryGlyph } from "@/components/macos/settings/battery"
export { Group, Row } from "@/components/macos/settings/controls"
export { DateTimePane } from "@/components/macos/settings/date-time"
export {
  useApplySettings,
  useBattery,
  useSettings,
} from "@/components/macos/settings/hooks"
export { LanguagePane } from "@/components/macos/settings/language"
export { WallpaperPane } from "@/components/macos/settings/wallpaper"

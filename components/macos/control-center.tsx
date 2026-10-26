"use client"

import * as React from "react"
import { Popover } from "@base-ui/react/popover"
import { Slider } from "@base-ui/react/slider"
import {
  Airplay,
  Bluetooth,
  Contrast,
  Copy,
  FastForward,
  Keyboard,
  Music,
  Play,
  Rewind,
  Sun,
  User,
  Volume1,
  Volume2,
  Wifi,
  type LucideIcon,
} from "lucide-react"
import { useTheme } from "next-themes"

import { OWNER } from "@/components/macos/about-panel"
import { cn } from "@/lib/utils"

// No panel behind the modules: each one is its own piece of glass over the desktop, as on macOS 26
const TILE = "material-glass"
const FOCUS =
  "outline-none focus-visible:ring-2 focus-visible:ring-selection/60"

// macOS Control Center: a 4-column grid of 64px modules. Dark Mode is the real control (Energy Mode lives in the
// menu bar's battery menu); like the iOS panel's radios, the rest only remember themselves (and the sliders not
// even that)
function ControlCenter({
  trigger,
  className,
}: {
  trigger: React.ReactNode
  className?: string
}) {
  const { resolvedTheme, setTheme } = useTheme()
  const dark = resolvedTheme === "dark"
  const [on, setOn] = React.useState({
    wifi: true,
    bluetooth: true,
    airdrop: true,
    stage: false,
    mirror: false,
    keyboard: false,
    focus: true,
  })
  const flip = (id: keyof typeof on) => () =>
    setOn((s) => ({ ...s, [id]: !s[id] }))

  return (
    <Popover.Root>
      <Popover.Trigger aria-label="Control Center" className={className}>
        {trigger}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner
          side="bottom"
          align="end"
          sideOffset={5}
          className="z-50 outline-none"
        >
          <Popover.Popup className="w-[292px] origin-(--transform-origin) text-[0.8125rem] text-foreground transition-[opacity,scale] duration-150 outline-none data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:data-starting-style:scale-100">
            <Popover.Title className="sr-only">Control Center</Popover.Title>
            <div className="grid grid-cols-4 gap-3">
              <PillToggle
                icon={Wifi}
                label="Wi-Fi"
                detail={
                  on.wifi ? `${OWNER.name.split(" ")[0]}’s iPhone` : "Off"
                }
                pressed={on.wifi}
                onClick={flip("wifi")}
              />
              <NowPlaying />
              <PillToggle
                icon={Bluetooth}
                label="Bluetooth"
                detail={on.bluetooth ? "On" : "Off"}
                pressed={on.bluetooth}
                onClick={flip("bluetooth")}
              />
              <PillToggle
                icon={AirDropGlyph}
                label="AirDrop"
                detail={on.airdrop ? "Everyone" : "Receiving Off"}
                pressed={on.airdrop}
                onClick={flip("airdrop")}
              />
              <RoundToggle
                icon={StageManagerGlyph}
                label="Stage Manager"
                pressed={on.stage}
                onClick={flip("stage")}
              />
              <RoundToggle
                icon={Copy}
                label="Screen Mirroring"
                pressed={on.mirror}
                onClick={flip("mirror")}
              />
              <RoundToggle
                icon={Contrast}
                label="Dark Mode"
                pressed={dark}
                onClick={() => setTheme(dark ? "light" : "dark")}
              />
              <RoundToggle
                icon={Keyboard}
                label="Keyboard Brightness"
                pressed={on.keyboard}
                onClick={flip("keyboard")}
              />
              <PillToggle
                icon={User}
                label="Personal"
                detail={on.focus ? "On" : "Off"}
                pressed={on.focus}
                onClick={flip("focus")}
                activeDisc="bg-[#bf5af2] text-white dark:bg-white dark:text-[#bf5af2]"
              />
              <SliderModule
                label="Display"
                min={
                  <Sun aria-hidden className="size-3.5" strokeWidth={2.25} />
                }
                max={<Sun aria-hidden className="size-5" strokeWidth={2.25} />}
                defaultValue={50}
              />
              <SliderModule
                label="Sound"
                min={
                  <Volume1 aria-hidden className="size-4" strokeWidth={2.25} />
                }
                max={
                  <Volume2 aria-hidden className="size-5" strokeWidth={2.25} />
                }
                defaultValue={85}
                extra={
                  <button
                    type="button"
                    aria-label="AirPlay"
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-full bg-black/10 dark:bg-white/20",
                      FOCUS
                    )}
                  >
                    <Airplay aria-hidden className="size-4" strokeWidth={2} />
                  </button>
                }
              />
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}

function PillToggle({
  icon: Icon,
  label,
  detail,
  pressed,
  onClick,
  // The icon disc when on: tint-filled in light mode, white with a tinted glyph in dark
  activeDisc = "bg-tint text-white dark:bg-white dark:text-tint",
}: {
  icon: LucideIcon | React.ComponentType<React.SVGProps<SVGSVGElement>>
  label: string
  detail: string
  pressed: boolean
  onClick: () => void
  activeDisc?: string
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "col-span-2 flex h-16 items-center gap-2 rounded-full pr-2.5 pl-1.5 text-left",
        TILE,
        FOCUS
      )}
    >
      <span
        className={cn(
          "flex size-11 shrink-0 items-center justify-center rounded-full",
          pressed ? activeDisc : "bg-black/10 dark:bg-white/15"
        )}
      >
        <Icon aria-hidden className="size-6" strokeWidth={2} />
      </span>
      <span className="min-w-0 flex-1 leading-tight">
        <span className="block truncate font-semibold">{label}</span>
        <span className="line-clamp-2 text-foreground/60">{detail}</span>
      </span>
    </button>
  )
}

function RoundToggle({
  icon: Icon,
  label,
  pressed,
  onClick,
}: {
  icon: LucideIcon | React.ComponentType<React.SVGProps<SVGSVGElement>>
  label: string
  pressed: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "flex size-16 items-center justify-center rounded-full",
        pressed
          ? "bg-white text-black shadow-[0_1px_3px_rgb(0_0_0/0.2)]"
          : TILE,
        FOCUS
      )}
    >
      <Icon aria-hidden className="size-7" strokeWidth={2} />
    </button>
  )
}

// ponytail: always "Not Playing"; the Spotify track is fetched server-side for the desktop widget, pass it down if this should show it
function NowPlaying() {
  return (
    <section
      aria-label="Now Playing"
      className={cn(
        "col-span-2 row-span-2 flex flex-col justify-between rounded-[32px] p-3.5",
        TILE
      )}
    >
      <span className="flex size-11 items-center justify-center rounded-[10px] bg-black/10 dark:bg-white/15">
        <Music aria-hidden className="size-5 text-foreground/50" />
      </span>
      <span className="leading-tight">
        <span className="block font-semibold">Not Playing</span>
        <span className="block text-foreground/60">Music</span>
      </span>
      <span
        aria-hidden
        className="flex justify-between px-1 text-foreground/40"
      >
        <Rewind className="size-5" fill="currentColor" />
        <Play className="size-5" fill="currentColor" />
        <FastForward className="size-5" fill="currentColor" />
      </span>
    </section>
  )
}

function SliderModule({
  label,
  min,
  max,
  defaultValue,
  extra,
}: {
  label: string
  min: React.ReactNode
  max: React.ReactNode
  defaultValue: number
  extra?: React.ReactNode
}) {
  return (
    <div className={cn("col-span-4 rounded-[28px] px-4 pt-2.5 pb-3", TILE)}>
      <p className="mb-1.5 font-semibold">{label}</p>
      <div className="flex items-center gap-2.5">
        {min}
        <Slider.Root
          defaultValue={defaultValue}
          aria-label={label}
          className="flex-1"
        >
          <Slider.Control className="flex h-5 items-center">
            <Slider.Track className="h-1 w-full rounded-full bg-black/10 dark:bg-white/15">
              <Slider.Indicator className="rounded-full bg-foreground" />
              <Slider.Thumb className="size-3.5 rounded-full bg-white opacity-0 shadow-[0_1px_3px_rgb(0_0_0/0.35)] outline-none has-focus-visible:opacity-100 data-dragging:opacity-100" />
            </Slider.Track>
          </Slider.Control>
        </Slider.Root>
        {max}
        {extra}
      </div>
    </div>
  )
}

// AirDrop's glyph: concentric arcs over a dot (an original drawing, not the SF Symbol)
function AirDropGlyph(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      {...props}
    >
      <path d="M7.5 17a6.5 6.5 0 1 1 9 0" />
      <path d="M9.5 14.5a3.5 3.5 0 1 1 5 0" />
      <path d="M5 20a10 10 0 1 1 14 0" />
      <circle cx="12" cy="12" r="1.25" fill="currentColor" stroke="none" />
    </svg>
  )
}

// Stage Manager's glyph: a strip of thumbnails beside the main window
function StageManagerGlyph(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" {...props}>
      <rect x="8" y="5" width="13" height="14" rx="2.5" />
      <path
        d="M3.5 6v2M3.5 11v2M3.5 16v2"
        strokeLinecap="round"
        strokeWidth={2.5}
      />
    </svg>
  )
}

export { ControlCenter }

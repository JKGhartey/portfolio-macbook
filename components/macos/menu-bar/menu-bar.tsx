"use client"

import * as React from "react"
import { Menubar } from "@base-ui/react/menubar"
import { Wifi } from "lucide-react"
import { AnimatePresence } from "motion/react"

import { AboutPanel } from "@/components/macos/about-panel"
import { JgMark } from "@/components/macos/jg-mark"
import { ControlCenter } from "@/components/macos/control-center"
import { PowerOverlay, type PowerMode } from "@/components/macos/power-overlay"
import { Spotlight } from "@/components/macos/spotlight/spotlight"
import { isTypingTarget } from "@/components/theme-provider"
import { isShortcut, MACOS_SHELL } from "@/lib/shortcut"
import type { AppMenu } from "@/lib/menus"

import { BarMenu, Entries } from "./bar-menu"
import { BatteryMenu } from "./battery-menu"
import { ControlCenterGlyph, SiriGlyph } from "./glyphs"
import { HelpMenu } from "./help-menu"
import { MenuClock } from "./menu-clock"
import { GLYPH } from "./styles"

function MenuBar({ menus }: { menus: AppMenu[] }) {
  const [app, ...rest] = menus
  const [about, setAbout] = React.useState(false)
  const [power, setPower] = React.useState<PowerMode | null>(null)
  const [spotlight, setSpotlight] = React.useState(false)
  const siriFrom = React.useRef(false)

  // ⌘K opens Spotlight (⌘Space belongs to the OS)
  React.useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.repeat ||
        isTypingTarget(event.target) ||
        !matchMedia(MACOS_SHELL).matches // no menu bar here, so ⌘K stays the browser's
      ) {
        return
      }
      if (isShortcut(event, "k")) {
        event.preventDefault()
        setSpotlight((open) => !open)
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  return (
    <>
      {/* Full screen: slides above the screen edge and comes back (frosted, so it reads over the window) when the
          pointer reaches the top 6px (::after), while focused, or while one of its menus is open */}
      <header className="fixed inset-x-0 top-0 z-40 hidden h-[34px] items-center px-2 text-[0.8125rem] text-white transition-transform duration-300 [text-shadow:0_0_6px_rgb(0_0_0/0.25)] macos:flex fullscreen:-translate-y-full fullscreen:bg-[rgb(246_246_246/0.7)] fullscreen:text-foreground fullscreen:backdrop-blur-[30px] fullscreen:backdrop-saturate-[1.8] fullscreen:[text-shadow:none] fullscreen:after:absolute fullscreen:after:inset-x-0 fullscreen:after:top-full fullscreen:after:h-1.5 fullscreen:after:content-[''] fullscreen:focus-within:translate-y-0 fullscreen:hover:translate-y-0 fullscreen:has-data-popup-open:translate-y-0 dark:fullscreen:bg-[rgb(30_30_30/0.6)]">
        <Menubar className="flex items-center">
          <BarMenu label="j g" title={<JgMark className="size-4" />}>
            <Entries
              items={[
                {
                  type: "item",
                  label: "About This Portfolio",
                  onSelect: () => setAbout(true),
                },
                { type: "separator" },
                {
                  type: "item",
                  label: "Sleep",
                  onSelect: () => setPower("sleep"),
                },
                {
                  type: "item",
                  label: "Restart…",
                  onSelect: () => setPower("restart"),
                },
                {
                  type: "item",
                  label: "Shut Down…",
                  onSelect: () => setPower("shutdown"),
                },
              ]}
            />
          </BarMenu>
          <BarMenu title={<b>{app.label}</b>}>
            <Entries items={app.items} />
          </BarMenu>
          {rest.map((menu) => (
            <BarMenu key={menu.label} title={menu.label}>
              <Entries items={menu.items} />
            </BarMenu>
          ))}
          <HelpMenu menus={menus} />
        </Menubar>
        <div className="ml-auto flex items-center gap-4 pr-2.5">
          <BatteryMenu />
          <Wifi aria-hidden className="size-4" strokeWidth={2} />
          <ControlCenter
            className={GLYPH}
            trigger={
              <ControlCenterGlyph aria-hidden className="size-[13.5px]" />
            }
          />
          <button
            type="button"
            aria-label="Siri"
            // Siri's place in the bar is the way into Spotlight here, and a second click closes it. The press also
            // counts as outside Spotlight, which closes it first, so toggle from the state the press began in
            onPointerDown={() => (siriFrom.current = spotlight)}
            onClick={() => {
              setSpotlight(!siriFrom.current)
              siriFrom.current = false // a keyboard press has no pointerdown, and only reaches here while closed
            }}
            className={GLYPH}
            data-popup-open={spotlight ? "" : undefined}
          >
            <SiriGlyph aria-hidden className="size-[13px]" />
          </button>
          <MenuClock />
        </div>
      </header>
      <Spotlight open={spotlight} onOpenChange={setSpotlight} />
      <AnimatePresence>
        {about && <AboutPanel onClose={() => setAbout(false)} />}
      </AnimatePresence>
      <AnimatePresence>
        {power && (
          <PowerOverlay
            key={power}
            mode={power}
            onWake={() => setPower(null)}
          />
        )}
      </AnimatePresence>
    </>
  )
}

export { MenuBar }

import * as React from "react"
import { animate, type MotionValue } from "motion/react"

import { spring } from "@/lib/springs"

// The green light: Full Screen takes the whole screen (click, ⌃⌘F); Zoom fills the desktop between the menu bar and
// the Dock (Option-click, double-click the toolbar), like macOS
type Screen = "window" | "full" | "zoomed"

// While any window is in full screen, <html data-fullscreen> tucks the menu bar and Dock away until the pointer
// reaches their screen edge (their `[html[data-fullscreen]_&]` styles)
let fullScreens = 0

// A window's Full Screen and Zoom. `x`/`y` are its drag offset from `origin`, `w`/`h` its size; ⌃⌘F only listens
// while the window is `active` (focused and open)
function useScreen({
  x,
  y,
  w,
  h,
  origin,
  reduceMotion,
  active,
}: {
  x: MotionValue<number>
  y: MotionValue<number>
  w: MotionValue<number>
  h: MotionValue<number>
  origin: { left: number; top: number; width: number; height: number }
  reduceMotion: boolean | null
  active: boolean
}) {
  const [screen, setScreen] = React.useState<Screen>("window")
  // Where the window was before Full Screen or Zoom, to go back to
  const savedRef = React.useRef({ x: 0, y: 0, width: origin.width, height: origin.height })

  function fit(to: Screen) {
    if (screen === "window") {
      savedRef.current = { x: x.get(), y: y.get(), width: w.get(), height: h.get() }
    }
    // Zoom stops at the Dock's top edge (and leaves the 34px menu bar showing); a hidden Dock sits below the screen
    const dockTop = document.querySelector('[aria-label="Dock"]')?.getBoundingClientRect().top ?? innerHeight - 66
    const target = {
      window: savedRef.current,
      full: { x: -origin.left, y: -origin.top, width: innerWidth, height: innerHeight },
      zoomed: { x: -origin.left, y: 34 - origin.top, width: innerWidth, height: Math.min(dockTop - 6, innerHeight) - 34 },
    }[to]
    const move = reduceMotion ? { duration: 0 } : spring.move
    animate(x, target.x, move)
    animate(y, target.y, move)
    animate(w, target.width, move)
    animate(h, target.height, move)
    setScreen(to)
  }
  const toggleFullScreen = () => fit(screen === "full" ? "window" : "full")
  const toggleZoom = () => fit(screen === "window" ? "zoomed" : "window")

  // Dragging or resizing a zoomed window makes it an ordinary window again, like macOS
  const unzoom = () => screen === "zoomed" && setScreen("window")

  React.useEffect(() => {
    if (screen !== "full") {
      return
    }
    fullScreens++
    document.documentElement.setAttribute("data-fullscreen", "")
    // Full screen keeps fitting the screen when the browser window resizes
    const refit = () => {
      w.set(innerWidth)
      h.set(innerHeight)
    }
    addEventListener("resize", refit)
    return () => {
      removeEventListener("resize", refit)
      if (--fullScreens === 0) {
        document.documentElement.removeAttribute("data-fullscreen")
      }
    }
  }, [screen, w, h])

  // ⌃⌘F toggles full screen for the front window
  const toggleRef = React.useRef(toggleFullScreen)
  React.useEffect(() => {
    toggleRef.current = toggleFullScreen
  })
  React.useEffect(() => {
    if (!active) {
      return
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.metaKey && !event.shiftKey && !event.altKey && event.key.toLowerCase() === "f") {
        event.preventDefault()
        toggleRef.current()
      }
    }
    addEventListener("keydown", onKeyDown)
    return () => removeEventListener("keydown", onKeyDown)
  }, [active])

  return { screen, toggleFullScreen, toggleZoom, unzoom }
}

export { useScreen }

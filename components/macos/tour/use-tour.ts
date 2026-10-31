import * as React from "react"

import { launchFromDock } from "@/components/macos/dock"
import type { Windows } from "@/components/macos/desktop/use-windows"
import type { Win } from "@/components/macos/desktop/views"
import {
  bannerOf,
  counts,
  end,
  finish,
  firstVisit,
  loadTour,
  markVisited,
  nearBottom,
  offer,
  READMES,
  replay,
  saveTour,
  START,
  stopOf,
  type Action,
  type Banner,
  type Target,
  type Tour,
} from "@/lib/tour"

// Reading storage can itself throw when site data is blocked
function store(kind: "localStorage" | "sessionStorage") {
  try {
    return window[kind]
  } catch {
    return undefined
  }
}

// The desktop shell is showing (the `macos` variant in globals.css); on phones the tour waits
const desktopShowing = () => matchMedia("(pointer: fine) and (min-width: 1024px)").matches

// Drives the guided tour (lib/tour.ts) from the desktop's windows: a stop is finished when its window closes, is
// scrolled to the end, or (content that doesn't scroll) has been in front for 10s. The trail lives in a ref, saved
// for the tab so a refresh remembers it; only the banner on screen is state
function useTour(desk: Windows) {
  const tour = React.useRef(START)
  const [banner, setBanner] = React.useState<Banner | null>(null)

  const save = React.useCallback((t: Tour) => {
    tour.current = t
    saveTour(store("sessionStorage"), t)
  }, [])
  // Read through a ref so step stays stable for the effects below, which run after this one
  const windows = React.useRef(desk.windows)
  React.useEffect(() => {
    windows.current = desk.windows
  }, [desk.windows])
  const step = React.useCallback(
    (r: ReturnType<typeof finish>) => {
      save(r.tour)
      if (r.banner) {
        const workOpen = windows.current.some((w) => stopOf(w) === "work")
        setBanner(bannerOf(r.tour, r.banner, workOpen))
      }
    },
    [save]
  )

  // Restore the trail, then the hello banner: 2s after the tab is in view with the desktop showing, on this
  // browser's first visit. A tab opened in the background waits until it's looked at
  React.useEffect(() => {
    tour.current = loadTour(store("sessionStorage"))
    if (!firstVisit(store("localStorage"))) {
      return
    }
    let timer: ReturnType<typeof setTimeout> | undefined
    function arm() {
      clearTimeout(timer)
      if (document.visibilityState === "visible" && desktopShowing()) {
        timer = setTimeout(() => {
          const r = offer(tour.current, "hello")
          if (r.banner) {
            markVisited(store("localStorage"))
          }
          step(r)
        }, 2000)
      }
    }
    arm()
    document.addEventListener("visibilitychange", arm)
    return () => {
      clearTimeout(timer)
      document.removeEventListener("visibilitychange", arm)
    }
  }, [step])

  // A stop's window closed (Close, Quit or Close Window all count)
  const before = React.useRef<Win[]>([])
  React.useEffect(() => {
    for (const w of before.current) {
      const stop = stopOf(w)
      if (stop && !desk.windows.some((x) => x.id === w.id)) {
        step(finish(tour.current, stop))
      }
    }
    before.current = desk.windows
  }, [desk.windows, step])

  // A stop that doesn't scroll is finished after 10s in front. By id, not the window object: that changes on every
  // drag, which would restart the 10s
  const frontId = desk.front?.id
  const frontStop = desk.front && stopOf(desk.front)
  React.useEffect(() => {
    const stop = frontStop
    if (frontId === undefined || !stop || !counts(stop, "idle") || tour.current.done.includes(stop)) {
      return
    }
    const timer = setTimeout(() => {
      const el = document.querySelector(`[data-tour-window="${frontId}"]`)
      const scrolls = [...(el?.querySelectorAll("*") ?? [])].some((e) => e.scrollHeight - e.clientHeight > 80)
      if (!scrolls) {
        step(finish(tour.current, stop))
      }
    }, 10_000)
    return () => clearTimeout(timer)
  }, [frontId, frontStop, step])

  // Scrolled to the end by the visitor: scrollTop > 0 skips sideways scrollers like code blocks
  function onScroll(w: Win, target: EventTarget) {
    const stop = stopOf(w)
    if (
      stop &&
      counts(stop, "scroll") &&
      target instanceof Element &&
      target.scrollTop > 0 &&
      nearBottom(target.scrollTop, target.clientHeight, target.scrollHeight)
    ) {
      step(finish(tour.current, stop))
    }
  }

  function open(target: Target) {
    const readme = READMES[target]
    if (readme) {
      desk.openDoc({ kind: "readme", slug: readme })
    } else if (target === "projects") {
      desk.openWindow("projects", "case")
    } else {
      launchFromDock(target)
    }
  }

  function choose(action: Action) {
    setBanner(null)
    if (action.open) {
      open(action.open)
    } else {
      save(end(tour.current))
    }
  }

  const dismiss = React.useCallback(() => {
    setBanner(null)
    save(end(tour.current))
  }, [save])

  // A banner that slid away unanswered, like a macOS notification: the trail goes on, and the next stop's banner
  // still comes. Only Later or the X ends it
  const hide = React.useCallback(() => setBanner(null), [])

  // Messages in the Dock: the banners come from there, so it brings the next one back
  const replayTour = () => step(replay(tour.current))

  return { banner, open, choose, dismiss, hide, onScroll, replay: replayTour }
}

export { useTour }

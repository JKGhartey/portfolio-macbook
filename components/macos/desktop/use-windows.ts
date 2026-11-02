import * as React from "react"

import { finderState, newFinder } from "@/components/macos/use-finder"
import { appById } from "@/lib/apps"
import { openTab, START_PAGE } from "@/lib/browser-tabs"
import { docKey, type Doc } from "@/lib/case-studies"
import { MACOS_SHELL } from "@/lib/shortcut"
import { BEST_WORK } from "@/lib/tour"
import { freshSession, loadWindows, saveWindows } from "@/lib/window-session"

import { FINDER, PAGES, PREVIEW, restorable, SETTINGS, VIEWS, type Win } from "./views"

const subscribeNothing = () => () => {}

// The desktop's window manager: every window back to front (the last one is in front), which apps are hidden, which
// app is in Show All Windows, and the places visited (the Dock's recent folders). A refresh brings back this tab's
// windows (lib/window-session.ts)
function useWindows() {
  const [windows, setWindows] = React.useState<Win[]>([])
  const [hidden, setHidden] = React.useState<string[]>([]) // apps hidden with Hide
  const [expose, setExpose] = React.useState<string | null>(null) // app in Show All Windows
  const [recents, setRecents] = React.useState<string[]>([]) // places visited, latest first

  // Restored once hydrated: the server and hydration render an empty desktop
  const hydrated = React.useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false
  )
  const [restored, setRestored] = React.useState(false)
  // A new tab on the desktop opens the best work, so the first screen shows the work (the name card says who this
  // is); a refresh keeps what was open
  if (hydrated && !restored) {
    setRestored(true)
    setWindows(
      freshSession() && matchMedia(MACOS_SHELL).matches
        ? [
            {
              id: 1,
              app: PAGES,
              state: "open",
              minimizedAt: 0,
              cascade: 0,
              finder: newFinder(),
              doc: { kind: "readme", slug: BEST_WORK },
            },
          ]
        : loadWindows(restorable).map((w) => ({
            ...w,
            // Saved before Read Mes opened in Pages, and Resume.pdf and screenshots in Preview
            app:
              w.doc?.kind === "readme"
                ? PAGES
                : w.doc?.kind === "images" || w.app === "resume"
                  ? PREVIEW
                  : w.app,
            restored: true,
          }))
    )
  }
  React.useEffect(() => {
    if (restored) {
      saveWindows(windows)
    }
  }, [restored, windows])

  // The front window: the topmost one that's open and not hidden. Its app owns the menu bar
  const front =
    windows.findLast((w) => w.state === "open" && !hidden.includes(w.app)) ??
    null

  const visit = (placeId: string) =>
    setRecents((r) =>
      [placeId, ...r.filter((id) => id !== placeId)].slice(0, 10)
    )
  const unhide = (app: string) =>
    setHidden((h) => (h.includes(app) ? h.filter((a) => a !== app) : h))
  // A case-study file (Team) is a document, not a Finder window: Finder with only one open still opens
  // a new window
  const windowsOf = (app: string) =>
    windows.filter((w) => w.app === app && !(app === FINDER && w.doc))
  const update = (id: number, change: (w: Win) => Win) =>
    setWindows((ws) => ws.map((w) => (w.id === id ? change(w) : w)))

  function stateOf(w: Win) {
    return finderState(
      w.finder,
      (change) => update(w.id, (x) => ({ ...x, finder: change(x.finder) })),
      visit
    )
  }

  function openWindow(app: string, placeId = "recents", find = false) {
    setWindows((ws) => [
      ...ws,
      {
        id: Math.max(0, ...ws.map((w) => w.id)) + 1,
        app,
        state: "open",
        minimizedAt: 0,
        cascade: ws.filter((w) => w.app === app).length % 8,
        finder: newFinder(placeId, find),
      },
    ])
    unhide(app)
    setExpose(null)
    visit(placeId)
  }

  // Opens a case-study file in its own window, or brings its window forward if it's already open (the screenshot
  // viewer jumps to the image opened). Web pages belong to Links, Read Mes to Pages, screenshots to Preview, Team to
  // Projects
  // Sites open as tabs in the one browser window
  function openDoc(file: Doc) {
    const open = windows.find((w) => w.doc && docKey(w.doc) === docKey(file))
    const doc = file.kind === "web" ? openTab(open?.doc, file.slug) : file
    if (open) {
      update(open.id, (w) => ({ ...w, doc }))
      focus(open.id)
      return
    }
    const app = doc.kind === "web" ? "links" : doc.kind === "readme" ? PAGES : doc.kind === "images" ? PREVIEW : FINDER
    setWindows((ws) => [
      ...ws,
      {
        id: Math.max(0, ...ws.map((w) => w.id)) + 1,
        app,
        state: "open",
        minimizedAt: 0,
        cascade: ws.filter((w) => w.app === app).length % 8,
        finder: newFinder(),
        doc,
      },
    ])
    unhide(app)
    setExpose(null)
  }

  // Raises a window (restoring it if minimized), shows its app if hidden and leaves Show All Windows
  function focus(id: number) {
    const target = windows.find((w) => w.id === id)
    if (!target) {
      return
    }
    // Raise the window as it is now, not `target`: openDoc updates its doc just before focusing it
    setWindows((ws) => {
      const current = ws.find((w) => w.id === id)
      if (!current || (ws.at(-1)?.id === id && current.state === "open")) {
        return ws // already in front: every click lands here, so skip the re-render
      }
      return [...ws.filter((w) => w.id !== id), { ...current, state: "open" }]
    })
    unhide(target.app)
    setExpose(null)
  }

  function minimize(id: number) {
    update(id, (w) => ({ ...w, state: "minimized", minimizedAt: Date.now() }))
  }

  function close(id: number) {
    setWindows((ws) => ws.filter((w) => w.id !== id))
  }

  function quit(app: string) {
    setWindows((ws) => ws.filter((w) => w.app !== app))
  }

  function hide(app: string) {
    setHidden((h) => (h.includes(app) ? h : [...h, app]))
    setExpose(null)
  }

  function showAll(app: string) {
    unhide(app)
    setExpose(app)
  }

  // A Dock click, like macOS: no windows opens one; otherwise its open windows come forward, and if they're all
  // minimized the last one minimized comes back
  function launch(app: string) {
    // A tool (Spotlight finds them too) shows where it lives: Finder's Applications
    if (appById(app)?.tool) {
      openWindow(FINDER, "applications")
      return
    }
    // Resume.pdf opens in Preview, as on macOS: its window comes forward, or a new one opens beside any screenshots
    if (app === "resume") {
      const pdf = windows.findLast((w) => w.app === PREVIEW && !w.doc)
      if (pdf) {
        focus(pdf.id)
      } else {
        openWindow(PREVIEW)
      }
      return
    }
    const mine = windowsOf(app)
    // Links with no windows opens on its Start Page, which leads to the sites and their stories
    if (app === "links" && !mine.length) {
      openDoc({ kind: "web", slug: START_PAGE })
      return
    }
    // Pages with no windows opens the best work's Read Me
    if (app === PAGES && !mine.length) {
      openDoc({ kind: "readme", slug: BEST_WORK })
      return
    }
    // Trash is the Bin in Finder, as on macOS: an open Bin window comes forward, otherwise a new one opens
    if (app === "trash") {
      const bin = windows.findLast(
        (w) =>
          w.app === FINDER &&
          !w.doc &&
          w.finder.nav.stack[w.finder.nav.index] === "bin"
      )
      if (bin) {
        focus(bin.id)
      } else {
        openWindow(FINDER, "bin")
      }
      return
    }
    if (app !== FINDER && app !== SETTINGS && app !== "links" && app !== PAGES && !VIEWS[app]) {
      return
    }
    unhide(app)
    setExpose(null)
    if (!mine.length) {
      openWindow(app)
    } else if (mine.some((w) => w.state === "open")) {
      const forward = (w: Win) => w.app === app && w.state === "open"
      setWindows((ws) => [
        ...ws.filter((w) => !forward(w)),
        ...ws.filter(forward),
      ])
    } else {
      // The windows minimized last come back together (a second Dock click minimizes an app's windows at once)
      const last = Math.max(...mine.map((w) => w.minimizedAt))
      const back = (w: Win) => mine.includes(w) && w.minimizedAt === last
      setWindows((ws) => [
        ...ws.filter((w) => !back(w)),
        ...ws.filter(back).map((w) => ({ ...w, state: "open" as const })),
      ])
    }
  }

  // A Dock click on the app in front minimizes its windows; otherwise it launches, as above
  function dockClick(app: string) {
    const mine = windowsOf(app)
    if (!front || !mine.includes(front)) {
      launch(app)
      return
    }
    const minimizedAt = Date.now()
    setWindows((ws) =>
      ws.map((w) =>
        mine.includes(w) && w.state === "open"
          ? { ...w, state: "minimized", minimizedAt }
          : w
      )
    )
  }

  return {
    windows,
    hidden,
    expose,
    recents,
    front,
    setExpose,
    update,
    stateOf,
    openWindow,
    openDoc,
    focus,
    minimize,
    close,
    quit,
    hide,
    showAll,
    launch,
    dockClick,
  }
}

type Windows = ReturnType<typeof useWindows>

export { useWindows, type Windows }

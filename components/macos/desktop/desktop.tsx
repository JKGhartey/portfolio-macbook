"use client"

import * as React from "react"
import { AnimatePresence, motion } from "motion/react"

import { Dock, isLaunching } from "@/components/macos/dock"
import { MenuBar } from "@/components/macos/menu-bar/menu-bar"
import { OPEN_FROM_CARD, type CardOpen } from "@/components/macos/profile-widget"
import { projectsMenus } from "@/components/macos/projects-menus"
import { finderState, newFinder } from "@/components/macos/use-finder"
import { TourBanner } from "@/components/macos/tour/banner"
import { DesktopFiles } from "@/components/macos/tour/desktop-files"
import { useTour } from "@/components/macos/tour/use-tour"
import { Window } from "@/components/macos/window"
import { exposeSlots } from "@/lib/expose"
import { MACOS_SHELL } from "@/lib/shortcut"

import { dockMenuFor } from "./dock-menus"
import { useDesktopShortcuts } from "./use-desktop-shortcuts"
import { useWindows } from "./use-windows"
import { FINDER, sizeOf, titleOf, VIEWS, type Win } from "./views"
import { WindowContent } from "./window-content"

function Desktop() {
  const desk = useWindows()
  const tour = useTour(desk)
  // The name card's buttons (profile-widget.tsx) open the best work, Contact or the resume, as the tour does.
  // Desktop is mounted under the phone shells too, so it only answers while it's the one showing
  React.useEffect(() => {
    const onCard = (e: Event) => matchMedia(MACOS_SHELL).matches && tour.open((e as CustomEvent<CardOpen>).detail.open)
    window.addEventListener(OPEN_FROM_CARD, onCard)
    return () => window.removeEventListener(OPEN_FROM_CARD, onCard)
  }, [tour])
  const { windows, hidden, expose, front, setExpose, update, stateOf, openWindow, focus, minimize, close, hide } = desk
  const finders = windows
    .filter((w) => w.app === FINDER && !w.doc)
    .sort((a, b) => a.id - b.id)

  // ⌘F searches Projects while one of its windows is in front; otherwise the browser's own Find in Page stays
  // With a case-study file in front, ⌘F stays the browser's Find in Page: it searches the document being read
  const frontFind = front && !front.doc ? stateOf(front).find : null
  useDesktopShortcuts(frontFind, expose, setExpose)

  // Show All Windows: the app's open windows tile, its minimized ones line up above the Dock
  const exposed = windows.filter((w) => w.app === expose)
  const exposedOpen = exposed.filter((w) => w.state === "open")
  const exposedMinimized = exposed.filter((w) => w.state === "minimized")
  const slots = expose
    ? exposeSlots(
        exposedOpen.length,
        exposedMinimized.length,
        window.innerWidth,
        window.innerHeight
      )
    : null
  const slotOf = (w: Win) =>
    !slots || w.app !== expose
      ? null
      : ((w.state === "open"
          ? slots.open[exposedOpen.indexOf(w)]
          : slots.minimized[exposedMinimized.indexOf(w)]) ?? null)

  // A case-study file in front isn't a Projects window: the menus treat Projects as closed (View greys out, Find opens one)
  const finderFront = front?.app === FINDER && !front.doc ? front : null

  return (
    <>
      {/* Trade-off: the menu bar always shows Projects' menus, even with System Settings in front; give Settings its own if it needs them */}
      <MenuBar
        menus={projectsMenus({
          // With no window open the menus still need a state to read; a fresh one greys out the window items
          finder: finderFront
            ? stateOf(finderFront)
            : finderState(newFinder(), () => {}),
          window: finderFront
            ? "open"
            : front?.doc
              ? "closed"
              : (finders.at(-1)?.state ?? "closed"),
          windows: finders.map((w) => ({
            title: titleOf(w),
            front: w.id === front?.id,
            onSelect: () => focus(w.id),
          })),
          openWindow: (placeId, find) => openWindow(FINDER, placeId, find),
          closeWindow: () => finderFront && close(finderFront.id),
          minimizeWindow: () => finderFront && minimize(finderFront.id),
          hide: () => hide(FINDER),
        })}
      />
      <AnimatePresence>
        {expose && (
          // App Exposé dims everything behind the app's windows; clicking it (or Esc) leaves
          <motion.div
            key="expose"
            aria-hidden
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setExpose(null)}
            className="fixed inset-0 z-[9] bg-black/45"
          />
        )}
      </AnimatePresence>
      <DesktopFiles onOpen={tour.open} />
      {/* Windows only ever show on the Mac, like the menu bar and Dock. Restored ones (sessionStorage is shared with
          a phone-sized frame of the same tab) or ones left open while the browser shrinks stay out of the phone shells.
          Rendered in a fixed order (raising a window must not move its DOM node and drop focus); z-index stacks them */}
      <div className="hidden macos:contents">
        {[...windows]
          .sort((a, b) => a.id - b.id)
          .map((w) => (
            <Window
              key={w.id}
              appId={w.app}
              title={titleOf(w)}
              compact={VIEWS[w.app]?.compact && !w.doc}
              state={w.state}
              {...sizeOf(w)}
              frame={w.frame}
              restored={w.restored}
              onFrame={(frame) => update(w.id, (x) => ({ ...x, frame }))}
              zIndex={10 + windows.indexOf(w)}
              focused={w.id === front?.id}
              // Show All Windows shows only that app, like macOS
              hidden={
                hidden.includes(w.app) || (expose !== null && w.app !== expose)
              }
              cascade={w.cascade}
              slot={slotOf(w)}
              onFocus={() => focus(w.id)}
              onClose={() => close(w.id)}
              onMinimize={() => minimize(w.id)}
            >
              {/* contents: no box of its own. The tour watches the window's scrolling and measures it from here */}
              <div
                className="contents"
                data-tour-window={w.id}
                onScrollCapture={(e) => tour.onScroll(w, e.target)}
              >
                {/* An app's code loads on first open; this keeps that wait inside its window, not the whole desktop */}
                <React.Suspense fallback={null}>
                  <WindowContent
                    w={w}
                    active={w.id === front?.id}
                    finder={stateOf(w)}
                    onOpenFile={desk.openDoc}
                    onOpenApp={desk.launch}
                    onDoc={(doc) =>
                      doc ? update(w.id, (x) => ({ ...x, doc })) : close(w.id)
                    }
                  />
                </React.Suspense>
              </div>
            </Window>
          ))}
      </div>
      <Dock
        running={[...new Set(windows.map((w) => w.app))]}
        // Messages has no window: it replays the tour, whose banners arrive from it. launchFromDock opens; only a
        // real Dock click can minimize the app in front
        onOpen={(app) =>
          app === "messages" ? tour.replay() : isLaunching() ? desk.launch(app) : desk.dockClick(app)
        }
        menuFor={(app) => dockMenuFor(app, desk)}
      />
      <TourBanner
        banner={tour.banner}
        onChoose={tour.choose}
        onDismiss={tour.dismiss}
        onExpire={tour.hide}
      />
    </>
  )
}

export { Desktop }

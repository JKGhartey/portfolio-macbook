"use client"

import * as React from "react"
import { AnimatePresence } from "motion/react"

import { AppContent } from "@/components/ios/app-content"
import { iosTitle } from "@/components/ios/app-icon"
import { appById, type App } from "@/lib/apps"
import { coversDock, shownFrame, type Frame } from "@/lib/ipad-windows"

import { IpadWindow } from "./ipad-window"
import type { useIpadWindows } from "./use-ipad-windows"

// Files and Settings show their sidebar once a window is this wide, as iPad apps do in a large window
const WIDE = 640

// The iPad's windows, floating over the home screen below the status bar. They open above the Dock, and can be
// dragged or grown down over it; the Dock tucks away while one overlaps it (`onDockCovered`), as in iPadOS 26
function IpadWindows({
  wm,
  inert,
  dockRef,
  onDockCovered,
}: {
  wm: ReturnType<typeof useIpadWindows>
  inert: boolean
  dockRef: React.RefObject<HTMLElement | null>
  onDockCovered: (covered: boolean) => void
}) {
  const { windows, area, setArea } = wm
  const ref = React.useRef<HTMLDivElement>(null)
  // The window being dragged or resized, followed live so the Dock moves as the window reaches it, not on release
  const live = React.useRef<{ id: number; frame: Frame } | null>(null)

  // The Dock's box is read untransformed (its wrapper doesn't move when it tucks away), so hiding it can't uncover it
  const checkDock = () => {
    const dock = dockRef.current?.getBoundingClientRect()
    const box = ref.current?.getBoundingClientRect()
    if (!dock || !box) {
      return
    }
    const frames = windows
      .filter((w) => !w.minimized)
      .map((w) => (live.current?.id === w.id ? live.current.frame : shownFrame(w.frame, w.full, area)))
    onDockCovered(coversDock(frames, { x: dock.left - box.left, y: dock.top - box.top, width: dock.width, height: dock.height }))
  }
  // After every change to the windows, before paint, so a window going full screen never shows the Dock over it
  React.useLayoutEffect(checkDock)

  React.useLayoutEffect(() => {
    const el = ref.current!
    const observer = new ResizeObserver(() => setArea({ width: el.clientWidth, height: el.clientHeight }))
    observer.observe(el)
    return () => observer.disconnect()
  }, [setArea])

  function close(id: number, app: string) {
    wm.close(id)
    // Focus goes back to the app's icon, as it does when a full-screen app closes (DESIGN.md §8)
    requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-ios-icon="${app}"]`)?.focus({ preventScroll: true }))
  }

  return (
    <div ref={ref} inert={inert} className="pointer-events-none fixed inset-x-0 top-8 bottom-0 z-[6]">
      <AnimatePresence>
        {area.width > 0 &&
          // A fixed DOM order, so bringing a window forward never remounts it; z-index does the stacking
          [...windows]
            .sort((a, b) => a.id - b.id)
            .map((w) => {
              const title = iosTitle(appById(w.app) as App)
              return (
                <IpadWindow
                  key={w.id}
                  title={title}
                  frame={w.frame}
                  full={w.full}
                  minimized={w.minimized}
                  area={area}
                  zIndex={windows.indexOf(w) + 1}
                  onFocus={() => wm.focus(w.id)}
                  onClose={() => close(w.id, w.app)}
                  onMinimize={() => wm.minimize(w.id)}
                  onToggleFull={() => wm.toggleFull(w.id)}
                  onFrame={(frame) => wm.setFrame(w.id, frame)}
                  // On release the committed frame takes over, and the check after that render settles the Dock
                  onLive={(frame) => {
                    live.current = frame && { id: w.id, frame }
                    if (frame) {
                      checkDock()
                    }
                  }}
                >
                  <React.Suspense fallback={null}>
                    <AppContent
                      key={w.rev}
                      id={w.app}
                      wide={w.full || w.frame.width >= WIDE}
                      doc={w.doc}
                      question={w.question}
                      resume={w.resume}
                      place={w.place}
                      onPreview={(doc) => wm.open("preview", { doc })}
                    />
                  </React.Suspense>
                </IpadWindow>
              )
            })}
      </AnimatePresence>
    </div>
  )
}

export { IpadWindows }

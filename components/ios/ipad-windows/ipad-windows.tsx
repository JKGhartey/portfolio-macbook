"use client"

import * as React from "react"
import { AnimatePresence } from "motion/react"

import { AppContent } from "@/components/ios/app-content"
import { iosTitle } from "@/components/ios/app-icon"
import { appById, type App } from "@/lib/apps"

import { IpadWindow } from "./ipad-window"
import type { useIpadWindows } from "./use-ipad-windows"

// Files and Settings show their sidebar once a window is this wide, as iPad apps do in a large window
const WIDE = 640

// The iPad's windows, floating over the home screen between the status bar and the Search pill, so the Dock below
// stays in reach to open another app. A full-screen window fills that same space
function IpadWindows({ wm, inert }: { wm: ReturnType<typeof useIpadWindows>; inert: boolean }) {
  const { windows, area, setArea } = wm
  const ref = React.useRef<HTMLDivElement>(null)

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
    // Bottom inset: the Search pill (48px), the iPad Dock (68px icons, 14px padding each side) and its 16px margin
    <div ref={ref} inert={inert} className="pointer-events-none fixed inset-x-0 top-8 bottom-[160px] z-[6]">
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
                >
                  <React.Suspense fallback={null}>
                    <AppContent key={w.rev} id={w.app} wide={w.full || w.frame.width >= WIDE} doc={w.doc} question={w.question} />
                  </React.Suspense>
                </IpadWindow>
              )
            })}
      </AnimatePresence>
    </div>
  )
}

export { IpadWindows }

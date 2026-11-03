import * as React from "react"

import type { Doc } from "@/lib/case-studies"
import { DOCK_ZONE, openFrame, type Area, type Frame } from "@/lib/ipad-windows"

// One iPad window. `rev` bumps when the app is reopened onto something new (a doc), so its content starts over there
type IpadWin = {
  id: number
  app: string
  frame: Frame
  full: boolean
  minimized: boolean
  rev: number
  doc?: Doc
  question?: string
  resume?: boolean
  place?: string
}
// What a window opens onto: a file (Files, Preview), Resume.pdf (Preview), a question (Ask Me) or a place (Files'
// Case Studies, from the name card's All projects)
type Opening = { doc?: Doc; question?: string; resume?: boolean; place?: string }
// Reopening onto something new replaces what the window had, rather than adding to it
const NOTHING: Opening = { doc: undefined, question: undefined, resume: undefined, place: undefined }

// The iPad's window manager: every window back to front (the last is in front). One window per app, like most iPad
// apps: opening an app that's already open brings its window back and forward
function useIpadWindows() {
  const [windows, setWindows] = React.useState<IpadWin[]>([])
  const [area, setArea] = React.useState<Area>({ width: 0, height: 0 })
  // open() reads the area from here, so it stays the same function and listeners needn't resubscribe
  const areaRef = React.useRef(area)
  React.useEffect(() => {
    areaRef.current = area
  }, [area])

  const toFront = (ws: IpadWin[], id: number) => [...ws.filter((w) => w.id !== id), ws.find((w) => w.id === id)!]
  const change = (id: number, fn: (w: IpadWin) => IpadWin) => setWindows((ws) => ws.map((w) => (w.id === id ? fn(w) : w)))

  const open = React.useCallback((app: string, opening?: Opening) => {
    setWindows((ws) => {
      const mine = ws.find((w) => w.app === app)
      if (mine) {
        const next = { ...mine, minimized: false, ...(opening && { ...NOTHING, ...opening, rev: mine.rev + 1 }) }
        return toFront(
          ws.map((w) => (w.id === mine.id ? next : w)),
          mine.id
        )
      }
      const id = Math.max(0, ...ws.map((w) => w.id)) + 1
      // A new window opens above the Dock; it only covers the Dock once you take it there
      const room = { ...areaRef.current, height: areaRef.current.height - DOCK_ZONE }
      return [...ws, { id, app, frame: openFrame(room, ws.length), full: false, minimized: false, rev: 0, ...opening }]
    })
  }, [])

  return {
    windows,
    area,
    setArea,
    open,
    focus: (id: number) => setWindows((ws) => (ws.at(-1)?.id === id ? ws : toFront(ws, id))),
    close: (id: number) => setWindows((ws) => ws.filter((w) => w.id !== id)),
    minimize: (id: number) => change(id, (w) => ({ ...w, minimized: true })),
    toggleFull: (id: number) => change(id, (w) => ({ ...w, full: !w.full })),
    // A drag or resize lands here; dragging a full-screen window takes it out of full screen, like iPadOS
    setFrame: (id: number, frame: Frame) => change(id, (w) => ({ ...w, frame, full: false })),
  }
}

export { useIpadWindows, type IpadWin, type Opening }

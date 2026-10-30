import * as React from "react"

import { apps } from "@/lib/apps"
import {
  loadOrder,
  loadRemoved,
  onDockReset,
  saveOrder,
  saveRemoved,
} from "@/lib/dock-order"

// Tools stay in Finder's Applications (TOOLS in lib/apps.ts). Visitors can rearrange the rest;
// Trash stays fixed after the divider. Transient apps (Resume) show only while they have a window
const docked = apps.filter((app) => !app.tool && !app.transient)
const movable = docked.filter((app) => !app.trailing)
const trailing = docked.filter((app) => app.trailing)
const transient = apps.filter((app) => app.transient)
const defaultOrder = movable.map((app) => app.id)
const removable = docked.filter((app) => !app.permanent).map((app) => app.id)
const subscribeNothing = () => () => {}

// Which apps the Dock shows, in what order: the visitor's saved arrangement once hydrated, the defaults before.
// `running` apps keep their icon even when removed; `announce` hears Reset Dock
function useDockOrder(running: string[], announce: (message: string) => void) {
  // The saved order and removals only exist in the browser, so the server and hydration render the default
  const hydrated = React.useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false
  )
  const [picked, setPicked] = React.useState<string[] | null>(null)
  const [pickedRemoved, setPickedRemoved] = React.useState<string[] | null>(
    null
  )
  const order = picked ?? (hydrated ? loadOrder(defaultOrder) : defaultOrder)
  const removed = pickedRemoved ?? (hydrated ? loadRemoved(removable) : [])

  React.useEffect(
    () =>
      onDockReset(() => {
        setPicked(defaultOrder)
        setPickedRemoved([])
        announce("Dock reset to the default apps and order")
      }),
    [announce]
  )
  // Like macOS, a removed app that's still running keeps its icon until it quits
  const shown = (id: string) => !removed.includes(id) || running.includes(id)
  const visible = order.filter(shown)
  const isDefault =
    removed.length === 0 && order.every((id, i) => id === defaultOrder[i])
  const opened = transient.filter((app) => running.includes(app.id))
  const icons = [
    ...visible.map((id) => movable.find((app) => app.id === id)!),
    ...opened,
    ...trailing.filter((app) => shown(app.id)),
  ]
  // Icons before the divider: the kept apps, then the transient ones open now
  const leading = visible.length + opened.length

  // Takes the visible order; hidden (removed) apps keep a place at the end
  function reorder(next: string[]) {
    const full = [...next, ...order.filter((id) => !next.includes(id))]
    setPicked(full)
    saveOrder(full)
  }

  function setRemoved(next: string[]) {
    setPickedRemoved(next)
    saveRemoved(next)
  }

  return { hydrated, removed, visible, icons, leading, isDefault, reorder, setRemoved }
}

export { useDockOrder }

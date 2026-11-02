"use client"

import * as React from "react"

import type { App } from "@/lib/apps"

// An app's badge (lib/apps.ts) shows until the app clears it, like Mail's once its message is read. Both shells' icons
// read it here, so clearing it in one window clears it everywhere.
// Trade-off: it lasts for this visit only; a reload brings the badge back
const cleared = new Set<string>()
const listeners = new Set<() => void>()

function clearBadge(id: string) {
  if (!cleared.has(id)) {
    cleared.add(id)
    listeners.forEach((listener) => listener())
  }
}

const badgeCleared = (id: string) => cleared.has(id)

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

// The badge to draw: the app's own, until it's cleared. The server always draws it
function useBadge(app: App) {
  const gone = React.useSyncExternalStore(subscribe, () => cleared.has(app.id), () => false)
  return gone ? undefined : app.badge
}

export { badgeCleared, clearBadge, useBadge }

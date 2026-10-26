// The visitor's Dock order lives only in their own browser; it is never shared or sent anywhere
const KEY = "dock-order"

// Saved ids that still exist keep their saved order; apps added since then go at the end, so none ever goes missing
function restoreOrder(saved: unknown, ids: string[]): string[] {
  const kept = Array.isArray(saved)
    ? [...new Set(saved)].filter((id) => ids.includes(id))
    : []
  return [...kept, ...ids.filter((id) => !kept.includes(id))]
}

// try/catch: storage can be blocked (private mode, disabled site data) or hold junk; the Dock then just uses the default
function loadOrder(ids: string[]): string[] {
  try {
    return restoreOrder(JSON.parse(localStorage.getItem(KEY) ?? "null"), ids)
  } catch {
    return ids
  }
}

// null forgets the saved order (Reset Dock)
function saveOrder(order: string[] | null) {
  try {
    if (order) {
      localStorage.setItem(KEY, JSON.stringify(order))
    } else {
      localStorage.removeItem(KEY)
    }
  } catch {}
}

// Apps the visitor removed from their Dock (Options ▸ Remove from Dock), stored beside the order
const REMOVED_KEY = "dock-removed"

// Only ids that can still be removed count; anything else in storage is ignored
function restoreRemoved(saved: unknown, removable: string[]): string[] {
  return Array.isArray(saved)
    ? [...new Set(saved)].filter((id) => removable.includes(id))
    : []
}

function loadRemoved(removable: string[]): string[] {
  try {
    return restoreRemoved(
      JSON.parse(localStorage.getItem(REMOVED_KEY) ?? "null"),
      removable
    )
  } catch {
    return []
  }
}

function saveRemoved(removed: string[]) {
  try {
    if (removed.length) {
      localStorage.setItem(REMOVED_KEY, JSON.stringify(removed))
    } else {
      localStorage.removeItem(REMOVED_KEY)
    }
  } catch {}
}

// Settings ▸ Desktop & Dock and the Dock's own menu both reset through here; the Dock listens and redraws
const resetListeners = new Set<() => void>()

function resetDock() {
  saveOrder(null)
  saveRemoved([])
  resetListeners.forEach((listener) => listener())
}

function onDockReset(listener: () => void) {
  resetListeners.add(listener)
  return () => {
    resetListeners.delete(listener)
  }
}

export {
  loadOrder,
  loadRemoved,
  onDockReset,
  resetDock,
  restoreOrder,
  restoreRemoved,
  saveOrder,
  saveRemoved,
}

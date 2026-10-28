import * as React from "react"

import { launchFromDock } from "@/components/macos/dock"
import { apps, ASK_ME_LIVE } from "@/lib/apps"
import { isShortcut } from "@/lib/shortcut"

import { APPLICATIONS, CATEGORIES, SCOPES } from "./catalog"

// Spotlight's search: the query, the scope (⌘1–⌘4) and Applications category it's narrowed to, the highlighted row,
// and what the field's keys do. `close` dismisses the panel; `inputRef` is the query field, refocused on scope changes
function useSpotlight(close: () => void, inputRef: React.RefObject<HTMLTextAreaElement | null>) {
  const [query, setQuery] = React.useState("")
  const [scope, setScope] = React.useState<string | null>(null)
  const [category, setCategory] = React.useState<string | null>(null)
  // -1: nothing highlighted until you type or press an arrow
  const [active, setActive] = React.useState(-1)
  const q = query.trim().toLowerCase()
  const current = SCOPES.find((s) => s.id === scope)
  const browsing = scope === "apps" && !q && !category
  // Nothing typed and no scope: the panel lists the scopes, and the arrows step through them
  const idle = !current && !q
  const results =
    scope === "apps"
      ? APPLICATIONS.filter(
          (app) =>
            app.title.toLowerCase().includes(q) &&
            (!category || CATEGORIES[category].includes(app.id))
        )
      : scope === null && q
        ? apps.filter((app) => app.title.toLowerCase().includes(q))
        : []

  function launch(id: string) {
    close()
    launchFromDock(id) // exactly a Dock click: opens the app's window, or bounces its icon
  }

  function pick(next: string | null) {
    setScope(next)
    setCategory(null)
    setActive(-1)
    inputRef.current?.focus()
  }

  function reset() {
    setQuery("")
    setScope(null)
    setCategory(null)
    setActive(-1)
  }

  function chooseCategory(name: string) {
    setCategory(category === name ? null : name)
    setActive(-1)
  }

  const rows = idle ? SCOPES.length : results.length
  const activeId = (idle ? SCOPES : results)[active]?.id
  const top = idle ? undefined : results[active]
  // Tahoe finishes the word in the field when the highlighted hit starts with what you typed: "spot|ify — Open"
  const completion =
    top && query && top.title.toLowerCase().startsWith(query.toLowerCase())
      ? top.title.slice(query.length)
      : null
  // Nothing matches: Enter hands the query to the assistant ("Ask Me", the Dock's Siri)
  const ask = ASK_ME_LIVE && !current && !!q && results.length === 0

  function onChange(value: string) {
    const next = value.replace(/\n/g, " ")
    setQuery(next)
    setActive(next.trim() ? 0 : -1)
  }

  function onKeyDown(event: React.KeyboardEvent) {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key]
    const n = SCOPES.findIndex((_, i) => isShortcut(event, String(i + 1)))
    if (n !== -1) {
      event.preventDefault()
      pick(scope === SCOPES[n].id ? null : SCOPES[n].id)
    } else if (event.key === "Backspace" && !query && scope) {
      pick(null) // Backspace in an empty field leaves the scope, as in Tahoe
    } else if (step && rows) {
      event.preventDefault()
      setActive((i) => (Math.max(i, step > 0 ? -1 : 0) + step + rows) % rows)
    } else if (event.key === "Enter") {
      event.preventDefault() // the field wraps, but a query is one line
      if (idle && SCOPES[active]) pick(SCOPES[active].id)
      else if (results[active]) launch(results[active].id)
      else if (ask) launch("assistant")
    }
  }

  return {
    query,
    scope,
    category,
    active,
    current,
    browsing,
    idle,
    results,
    rows,
    activeId,
    top,
    completion,
    ask,
    setActive,
    launch,
    pick,
    reset,
    chooseCategory,
    onChange,
    onKeyDown,
  }
}

type SpotlightState = ReturnType<typeof useSpotlight>

export { useSpotlight, type SpotlightState }

import * as React from "react"

import { isTypingTarget } from "@/components/theme-provider"
import { isShortcut, MACOS_SHELL } from "@/lib/shortcut"

// ⌘F runs `find` (Projects' search, while one of its windows is in front; null leaves the browser's own Find in
// Page); Esc leaves Show All Windows (`expose`, the app showing)
function useDesktopShortcuts(find: (() => void) | null, expose: string | null, setExpose: (app: string | null) => void) {
  React.useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.repeat ||
        isTypingTarget(event.target) ||
        !find ||
        !matchMedia(MACOS_SHELL).matches
      ) {
        return
      }
      if (isShortcut(event, "f")) {
        event.preventDefault()
        find()
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [find])

  React.useEffect(() => {
    if (!expose) {
      return
    }
    const onKeyDown = (event: KeyboardEvent) =>
      event.key === "Escape" && setExpose(null)
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [expose, setExpose])
}

export { useDesktopShortcuts }

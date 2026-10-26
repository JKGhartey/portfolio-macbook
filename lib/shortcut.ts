// The macOS shell's media query (the `macos:` Tailwind variant in app/globals.css). Shortcuts are only taken here,
// where the menu bar exists; elsewhere the browser keeps them
const MACOS_SHELL = "(pointer: fine) and (min-width: 1024px)"

type KeyPress = Pick<KeyboardEvent, "key" | "metaKey" | "ctrlKey" | "shiftKey" | "altKey">

// ⌘ (or Ctrl, off the Mac) plus `key`, and nothing else: Shift/Option combos stay with the browser, and ⌃⌘
// together is a different shortcut (⌃⌘F is Enter Full Screen, not ⌘F)
function isShortcut(event: KeyPress, key: string) {
  return event.metaKey !== event.ctrlKey && !event.shiftKey && !event.altKey && event.key.toLowerCase() === key
}

export { isShortcut, MACOS_SHELL }

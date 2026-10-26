import { GO_PLACES, GROUPINGS } from "@/components/macos/finder"
import type { FinderState } from "@/components/macos/use-finder"
import type { WindowState } from "@/components/macos/window"
import type { AppMenu, MenuEntry, MenuItem } from "@/lib/menus"

const item = (
  label: string,
  rest: Omit<MenuItem, "type" | "label"> = {}
): MenuItem => ({ type: "item", label, ...rest })
const separator: MenuEntry = { type: "separator" }

// Projects' menu bar, laid out like Finder's (DESIGN.md §10: visible labels say Projects, never Finder).
// Greyed items are macOS actions that have no meaning here
// `finder` and `window` are the front Projects window's; `windows` lists every one for the Window menu
function projectsMenus({
  finder,
  window,
  windows,
  openWindow,
  closeWindow,
  minimizeWindow,
  hide,
}: {
  finder: FinderState
  window: WindowState | "closed"
  windows: { title: string; front: boolean; onSelect: () => void }[]
  openWindow: (placeId?: string, find?: boolean) => void
  closeWindow: () => void
  minimizeWindow: () => void
  hide: () => void
}): AppMenu[] {
  const closed = window === "closed"

  return [
    {
      label: "Projects",
      items: [
        item("About Projects", { disabled: true }),
        separator,
        item("Hide Projects", {
          shortcut: "⌘H",
          disabled: windows.length === 0,
          onSelect: hide,
        }),
        item("Hide Others", { shortcut: "⌥⌘H", disabled: true }),
      ],
    },
    {
      label: "File",
      items: [
        item("New Window", { shortcut: "⌘N", onSelect: () => openWindow() }),
        separator,
        item("Close Window", {
          shortcut: "⌘W",
          disabled: closed,
          onSelect: closeWindow,
        }),
      ],
    },
    {
      label: "Edit",
      items: [
        item("Undo", { shortcut: "⌘Z", disabled: true }),
        item("Redo", { shortcut: "⇧⌘Z", disabled: true }),
        separator,
        item("Cut", { shortcut: "⌘X", disabled: true }),
        item("Copy", { shortcut: "⌘C", disabled: true }),
        item("Paste", { shortcut: "⌘V", disabled: true }),
        item("Select All", { shortcut: "⌘A", disabled: true }),
        separator,
        item("Find", {
          shortcut: "⌘F",
          // Like Finder, Find with no window open opens one
          onSelect: () =>
            closed ? openWindow(undefined, true) : finder.find(),
        }),
      ],
    },
    {
      label: "View",
      items: [
        item("as Icons", {
          shortcut: "⌘1",
          disabled: closed,
          checked: finder.view === "icons",
          onSelect: () => finder.setView("icons"),
        }),
        item("as List", {
          shortcut: "⌘2",
          disabled: closed,
          checked: finder.view === "list",
          onSelect: () => finder.setView("list"),
        }),
        item("as Gallery", {
          shortcut: "⌘4",
          disabled: closed,
          checked: finder.view === "gallery",
          onSelect: () => finder.setView("gallery"),
        }),
        separator,
        {
          type: "submenu",
          label: "Group By",
          items: GROUPINGS.map((g) =>
            item(g.label, {
              disabled: closed,
              checked: finder.grouping === g.id,
              onSelect: () => finder.setGrouping(g.id),
            })
          ),
        },
      ],
    },
    {
      label: "Go",
      items: [
        item("Back", {
          shortcut: "⌘[",
          disabled: closed || !finder.canBack,
          onSelect: () => finder.step(-1),
        }),
        item("Forward", {
          shortcut: "⌘]",
          disabled: closed || !finder.canForward,
          onSelect: () => finder.step(1),
        }),
        separator,
        ...GO_PLACES.map((place) =>
          item(place.label, {
            onSelect: () =>
              closed ? openWindow(place.id) : finder.go(place.id),
          })
        ),
      ],
    },
    {
      label: "Window",
      items: [
        item("Minimize", {
          shortcut: "⌘M",
          disabled: window !== "open",
          onSelect: minimizeWindow,
        }),
        item("Zoom", { disabled: true }),
        ...(windows.length
          ? [
              separator,
              ...windows.map((w) =>
                item(w.title, { checked: w.front, onSelect: w.onSelect })
              ),
            ]
          : []),
      ],
    },
  ]
}

export { projectsMenus }

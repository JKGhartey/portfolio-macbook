import type { DockMenu, DockMenuItem } from "@/components/macos/dock"
import { placeLabel } from "@/components/macos/finder"
import { CASE_STUDIES, SIDE_PROJECTS } from "@/lib/case-studies"

import type { Windows } from "./use-windows"
import { FINDER, PAGES, titleOf, type Win } from "./views"

// Every Read Me Pages can open: the case studies, then the side projects that have one
const READ_MES = [...CASE_STUDIES, ...SIDE_PROJECTS.filter((p) => p.readme)]

// An app icon's right-click menu: its windows, then (for Projects) Finder's commands and recent folders, (for Pages)
// the Read Mes; Show All Windows, Hide and Quit below
function dockMenuFor(app: string, desk: Windows): DockMenu {
  const { windows, front, hidden, recents, focus, showAll, hide, openWindow, openDoc, quit } = desk
  const mine = windows.filter((w) => w.app === app)
  // macOS lists an app's windows by name: ✓ the front one, ◆ the minimized ones
  const list: DockMenuItem[] = [...mine]
    .sort((a, b) => titleOf(a).localeCompare(titleOf(b)))
    .map((w: Win) => ({
      label: titleOf(w),
      mark:
        w.id === front?.id
          ? "check"
          : w.state === "minimized"
            ? "diamond"
            : undefined,
      onSelect: () => focus(w.id),
    }))
  const actions: DockMenuItem[] = [
    {
      label: "Show All Windows",
      disabled: !mine.length,
      onSelect: () => showAll(app),
    },
    {
      label: "Hide",
      disabled: !mine.length || hidden.includes(app),
      onSelect: () => hide(app),
    },
  ]

  if (app === FINDER) {
    // Finder's own commands; the greyed ones have no meaning here. Finder never quits (macOS)
    const commands: DockMenuItem[] = [
      { label: "New Finder Window", onSelect: () => openWindow(FINDER) },
      { label: "New Smart Folder", disabled: true },
      { label: "Find…", onSelect: () => openWindow(FINDER, "recents", true) },
      { label: "Go to Folder…", disabled: true },
      { label: "Connect to Server…", disabled: true },
    ]
    const folders = recents
      .map((id) => ({ id, label: placeLabel(id) }))
      .sort((a, b) => a.label.localeCompare(b.label))
      .map((p) => ({
        label: p.label,
        onSelect: () => openWindow(FINDER, p.id),
      }))
    return { sections: [list, commands, folders], actions }
  }
  if (app === PAGES) {
    const readMes = READ_MES.map((study) => ({
      label: study.name,
      onSelect: () => openDoc({ kind: "readme", slug: study.slug }),
    }))
    return {
      sections: [list, readMes],
      actions: mine.length ? [...actions, { label: "Quit", onSelect: () => quit(app) }] : [],
    }
  }
  return mine.length
    ? {
        sections: [list],
        actions: [...actions, { label: "Quit", onSelect: () => quit(app) }],
      }
    : { sections: [], actions: [] }
}

export { dockMenuFor }

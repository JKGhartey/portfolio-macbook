"use client"

import * as React from "react"
import { AnimatePresence, motion } from "motion/react"
import { X } from "lucide-react"

import { About } from "@/components/apps/about"
import { AskMe } from "@/components/apps/ask-me"
import { Calendar } from "@/components/apps/calendar"
import { Contact } from "@/components/apps/contact"
import { Contacts } from "@/components/apps/contacts"
import { Cursor } from "@/components/apps/cursor"
import { Notes } from "@/components/apps/notes"
import { Resume } from "@/components/apps/resume"
import { Terminal } from "@/components/apps/terminal"
import { Browser } from "@/components/case-study/browser"
import { ImageViewer } from "@/components/case-study/image-viewer"
import { ReadMe } from "@/components/case-study/read-me"
import { Team } from "@/components/case-study/team"
import { DocWindow } from "@/components/macos/doc-window"
import { Dock, type DockMenu, type DockMenuItem } from "@/components/macos/dock"
import { Finder, placeLabel } from "@/components/macos/finder"
import { MenuBar } from "@/components/macos/menu-bar"
import { projectsMenus } from "@/components/macos/projects-menus"
import { SettingsApp, useApplySettings } from "@/components/macos/settings"
import {
  finderState,
  newFinder,
  type FinderData,
} from "@/components/macos/use-finder"
import { Window, type WindowState } from "@/components/macos/window"
import { isTypingTarget } from "@/components/theme-provider"
import { appById, openLink } from "@/lib/apps"
import { caseStudy, closeTab, docKey, docTitle, openTab, project, type Doc } from "@/lib/case-studies"
import { exposeSlots } from "@/lib/expose"
import { isShortcut, MACOS_SHELL } from "@/lib/shortcut"
import { cn } from "@/lib/utils"
import { loadWindows, saveWindows, type Frame } from "@/lib/window-session"

const FINDER = "projects"
const SETTINGS = "settings" // one window only, like System Settings: the Dock never opens a second
// Apps whose one window shows a single view, titled the way macOS would title it
const VIEWS: Record<string, { title: string; icon: string; width: number; height: number; chrome?: string; compact?: boolean; frameless?: boolean; view: React.ReactNode }> = {
  about: { title: "About Me", icon: "/icons/About.png", width: 560, height: 640, view: <About /> },
  contacts: { title: "Contacts", icon: "/icons/Contacts.png", width: 520, height: 560, view: <Contacts /> },
  resume: { title: "Résumé.pdf", icon: "/icons/Preview.png", width: 760, height: 640, view: <Resume /> },
  contact: { title: "New Message", icon: "/icons/Mail.png", width: 620, height: 500, view: <Contact /> },
  notes: { title: "Notes", icon: "/icons/Notes.png", width: 860, height: 600, view: <Notes /> },
  terminal: { title: "jerome — -zsh — 80×24", icon: "/icons/Folder.png", width: 680, height: 440, chrome: "dark:bg-[#2f2f2f] dark:text-[#9c9c9d]", compact: true, view: <Terminal /> },
  // Cursor draws its own title bar
  cursor: { title: "portfolio-macbook — Cursor", icon: "/icons/Cursor.png", width: 1000, height: 640, compact: true, frameless: true, view: <Cursor titleBar /> },
  calendar: { title: "Calendar", icon: "/icons/Calendar.png", width: 980, height: 680, view: <Calendar /> },
  assistant: { title: "Ask Me", icon: "/icons/Siri.png", width: 520, height: 600, view: <AskMe /> },
}

type Win = {
  id: number
  app: string
  state: WindowState
  minimizedAt: number
  cascade: number
  finder: FinderData
  doc?: Doc // a case-study file's window (Read Me, Team, screenshots, site); unset for Projects and Settings windows
  frame?: Frame // where it was last dragged or resized to; unset until then
  restored?: boolean // brought back after a refresh, so it skips the grow-in from the Dock
}

const subscribeNothing = () => () => {}

// A saved window comes back only if its app and case study still exist (the site may have changed since it was saved)
const restorable = (w: Win) =>
  w.doc
    ? w.doc.kind === "web"
      ? (w.doc.tabs ?? [w.doc.slug]).every((slug) => project(slug))
      : !!caseStudy(w.doc.slug)
    : w.app === FINDER || w.app === SETTINGS || !!VIEWS[w.app]

const titleOf = (w: Win) =>
  w.doc
    ? docTitle(w.doc)
    : w.app === SETTINGS
    ? "System Settings"
    : VIEWS[w.app]
    ? VIEWS[w.app].title
    : placeLabel(w.finder.nav.stack[w.finder.nav.index])

function Desktop() {
  useApplySettings()
  // Every open window, back to front: the last one is in front
  const [windows, setWindows] = React.useState<Win[]>([])
  const [hidden, setHidden] = React.useState<string[]>([]) // apps hidden with Hide
  const [expose, setExpose] = React.useState<string | null>(null) // app in Show All Windows
  const [recents, setRecents] = React.useState<string[]>([]) // places visited, latest first (the Dock's recent folders)

  // A refresh brings back this tab's windows. Restored once hydrated: the server and hydration render an empty desktop
  const hydrated = React.useSyncExternalStore(
    subscribeNothing,
    () => true,
    () => false
  )
  const [restored, setRestored] = React.useState(false)
  if (hydrated && !restored) {
    setRestored(true)
    setWindows(loadWindows(restorable).map((w) => ({ ...w, restored: true })))
  }
  React.useEffect(() => {
    if (restored) {
      saveWindows(windows)
    }
  }, [restored, windows])

  // The front window: the topmost one that's open and not hidden. Its app owns the menu bar
  const front =
    windows.findLast((w) => w.state === "open" && !hidden.includes(w.app)) ??
    null
  const finders = windows
    .filter((w) => w.app === FINDER && !w.doc)
    .sort((a, b) => a.id - b.id)

  const visit = (placeId: string) =>
    setRecents((r) =>
      [placeId, ...r.filter((id) => id !== placeId)].slice(0, 10)
    )
  const unhide = (app: string) =>
    setHidden((h) => (h.includes(app) ? h.filter((a) => a !== app) : h))
  const update = (id: number, change: (w: Win) => Win) =>
    setWindows((ws) => ws.map((w) => (w.id === id ? change(w) : w)))

  function stateOf(w: Win) {
    return finderState(
      w.finder,
      (change) => update(w.id, (x) => ({ ...x, finder: change(x.finder) })),
      visit
    )
  }

  function openWindow(app: string, placeId = "recents", find = false) {
    setWindows((ws) => [
      ...ws,
      {
        id: Math.max(0, ...ws.map((w) => w.id)) + 1,
        app,
        state: "open",
        minimizedAt: 0,
        cascade: ws.filter((w) => w.app === app).length % 8,
        finder: newFinder(placeId, find),
      },
    ])
    unhide(app)
    setExpose(null)
    visit(placeId)
  }

  // Opens a case-study file in its own window, or brings its window forward if it's already open (the screenshot
  // viewer jumps to the image opened). Web pages belong to Links; the rest to Projects, so the Dock never changes
  // Sites open as tabs in the one browser window
  function openDoc(file: Doc) {
    const open = windows.find((w) => w.doc && docKey(w.doc) === docKey(file))
    const doc = file.kind === "web" ? openTab(open?.doc, file.slug) : file
    if (open) {
      update(open.id, (w) => ({ ...w, doc }))
      focus(open.id)
      return
    }
    const app = doc.kind === "web" ? "links" : FINDER
    setWindows((ws) => [
      ...ws,
      {
        id: Math.max(0, ...ws.map((w) => w.id)) + 1,
        app,
        state: "open",
        minimizedAt: 0,
        cascade: ws.filter((w) => w.app === app).length % 8,
        finder: newFinder(),
        doc,
      },
    ])
    unhide(app)
    setExpose(null)
  }

  // Raises a window (restoring it if minimized), shows its app if hidden and leaves Show All Windows
  function focus(id: number) {
    const target = windows.find((w) => w.id === id)
    if (!target) {
      return
    }
    // Raise the window as it is now, not `target`: openDoc updates its doc just before focusing it
    setWindows((ws) => {
      const current = ws.find((w) => w.id === id)
      if (!current || (ws.at(-1)?.id === id && current.state === "open")) {
        return ws // already in front: every click lands here, so skip the re-render
      }
      return [...ws.filter((w) => w.id !== id), { ...current, state: "open" }]
    })
    unhide(target.app)
    setExpose(null)
  }

  function minimize(id: number) {
    update(id, (w) => ({ ...w, state: "minimized", minimizedAt: Date.now() }))
  }

  function close(id: number) {
    setWindows((ws) => ws.filter((w) => w.id !== id))
  }

  function hide(app: string) {
    setHidden((h) => (h.includes(app) ? h : [...h, app]))
    setExpose(null)
  }

  function showAll(app: string) {
    unhide(app)
    setExpose(app)
  }

  // A Dock click, like macOS: no windows opens one; otherwise its open windows come forward, and if they're all
  // minimized the last one minimized comes back
  function launch(app: string) {
    const url = appById(app)?.url
    if (url) {
      openLink(url)
      return
    }
    const mine = windows.filter((w) => w.app === app)
    // Links has windows only once a case study's site is opened; with none there's nothing to show
    if (app !== FINDER && app !== SETTINGS && !VIEWS[app] && !(app === "links" && mine.length)) {
      return
    }
    unhide(app)
    setExpose(null)
    if (!mine.length) {
      openWindow(app)
    } else if (mine.some((w) => w.state === "open")) {
      const forward = (w: Win) => w.app === app && w.state === "open"
      setWindows((ws) => [
        ...ws.filter((w) => !forward(w)),
        ...ws.filter(forward),
      ])
    } else {
      focus(mine.reduce((a, b) => (b.minimizedAt > a.minimizedAt ? b : a)).id)
    }
  }

  function menuFor(app: string): DockMenu {
    const mine = windows.filter((w) => w.app === app)
    // macOS lists an app's windows by name: ✓ the front one, ◆ the minimized ones
    const list: DockMenuItem[] = [...mine]
      .sort((a, b) => titleOf(a).localeCompare(titleOf(b)))
      .map((w) => ({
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
    return mine.length
      ? {
          sections: [list],
          actions: [
            ...actions,
            {
              label: "Quit",
              onSelect: () =>
                setWindows((ws) => ws.filter((w) => w.app !== app)),
            },
          ],
        }
      : { sections: [], actions: [] }
  }

  // ⌘F searches Projects while one of its windows is in front; otherwise the browser's own Find in Page stays
  // With a case-study file in front, ⌘F stays the browser's Find in Page: it searches the document being read
  const frontFind = front && !front.doc ? stateOf(front).find : null
  React.useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.repeat ||
        isTypingTarget(event.target) ||
        !frontFind ||
        !matchMedia(MACOS_SHELL).matches
      ) {
        return
      }
      if (isShortcut(event, "f")) {
        event.preventDefault()
        frontFind()
      }
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [frontFind])

  // Esc leaves Show All Windows
  React.useEffect(() => {
    if (!expose) {
      return
    }
    const onKeyDown = (event: KeyboardEvent) =>
      event.key === "Escape" && setExpose(null)
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [expose])

  // Show All Windows: the app's open windows tile, its minimized ones line up above the Dock
  const exposed = windows.filter((w) => w.app === expose)
  const exposedOpen = exposed.filter((w) => w.state === "open")
  const exposedMinimized = exposed.filter((w) => w.state === "minimized")
  const slots = expose
    ? exposeSlots(
        exposedOpen.length,
        exposedMinimized.length,
        window.innerWidth,
        window.innerHeight
      )
    : null
  const slotOf = (w: Win) =>
    !slots || w.app !== expose
      ? null
      : ((w.state === "open"
          ? slots.open[exposedOpen.indexOf(w)]
          : slots.minimized[exposedMinimized.indexOf(w)]) ?? null)

  // A case-study file in front isn't a Projects window: the menus treat Projects as closed (View greys out, Find opens one)
  const finderFront = front?.app === FINDER && !front.doc ? front : null

  return (
    <>
      {/* ponytail: the menu bar always shows Projects' menus, even with System Settings in front; give Settings its own if it needs them */}
      <MenuBar
        menus={projectsMenus({
          // With no window open the menus still need a state to read; a fresh one greys out the window items
          finder: finderFront
            ? stateOf(finderFront)
            : finderState(newFinder(), () => {}),
          window: finderFront
            ? "open"
            : front?.doc
              ? "closed"
              : (finders.at(-1)?.state ?? "closed"),
          windows: finders.map((w) => ({
            title: titleOf(w),
            front: w.id === front?.id,
            onSelect: () => focus(w.id),
          })),
          openWindow: (placeId, find) => openWindow(FINDER, placeId, find),
          closeWindow: () => finderFront && close(finderFront.id),
          minimizeWindow: () => finderFront && minimize(finderFront.id),
          hide: () => hide(FINDER),
        })}
      />
      <AnimatePresence>
        {expose && (
          // App Exposé dims everything behind the app's windows; clicking it (or Esc) leaves
          <motion.div
            key="expose"
            aria-hidden
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setExpose(null)}
            className="fixed inset-0 z-[9] bg-black/45"
          />
        )}
      </AnimatePresence>
      {/* Rendered in a fixed order (raising a window must not move its DOM node and drop focus); z-index stacks them */}
      {[...windows]
        .sort((a, b) => a.id - b.id)
        .map((w) => (
          <Window
            key={w.id}
            appId={w.app}
            title={titleOf(w)}
            compact={VIEWS[w.app]?.compact && !w.doc}
            state={w.state}
            width={w.app === SETTINGS ? 720 : w.doc ? DOC_SIZE[w.doc.kind].width : (VIEWS[w.app]?.width ?? 880)}
            height={w.doc ? DOC_SIZE[w.doc.kind].height : (VIEWS[w.app]?.height ?? 520)}
            frame={w.frame}
            restored={w.restored}
            onFrame={(frame) => update(w.id, (x) => ({ ...x, frame }))}
            zIndex={10 + windows.indexOf(w)}
            focused={w.id === front?.id}
            // Show All Windows shows only that app, like macOS
            hidden={
              hidden.includes(w.app) || (expose !== null && w.app !== expose)
            }
            cascade={w.cascade}
            slot={slotOf(w)}
            onFocus={() => focus(w.id)}
            onClose={() => close(w.id)}
            onMinimize={() => minimize(w.id)}
          >
            {w.doc ? (
              <DocWindow kind={w.doc.kind} title={titleOf(w)}>
                <DocView
                  doc={w.doc}
                  active={w.id === front?.id}
                  onDoc={(doc) => (doc ? update(w.id, (x) => ({ ...x, doc })) : close(w.id))}
                />
              </DocWindow>
            ) : w.app === SETTINGS ? (
              <SettingsApp />
            ) : VIEWS[w.app]?.frameless ? (
              VIEWS[w.app].view
            ) : VIEWS[w.app] ? (
              <DocWindow icon={VIEWS[w.app].icon} title={titleOf(w)} className={VIEWS[w.app].chrome} compact={VIEWS[w.app].compact}>
                <div className="h-full overflow-y-auto">{VIEWS[w.app].view}</div>
              </DocWindow>
            ) : (
              <Finder state={stateOf(w)} onOpenFile={openDoc} />
            )}
          </Window>
        ))}
      <Dock
        running={[...new Set(windows.map((w) => w.app))]}
        onOpen={launch}
        menuFor={menuFor}
      />
    </>
  )
}

// Opening size per kind of case-study file
const DOC_SIZE = {
  readme: { width: 920, height: 640 },
  team: { width: 640, height: 460 },
  images: { width: 900, height: 600 },
  web: { width: 1000, height: 640 },
}

// `onDoc(null)` closes the window (the browser's last tab)
function DocView({ doc, active, onDoc }: { doc: Doc; active: boolean; onDoc: (doc: Doc | null) => void }) {
  if (doc.kind === "web") {
    return <BrowserTabs doc={doc} active={active} onDoc={onDoc} />
  }
  const study = caseStudy(doc.slug)!
  switch (doc.kind) {
    case "readme":
      return <ReadMe study={study} />
    case "team":
      return <Team study={study} member={doc.member} />
    case "images":
      return <ImageViewer study={study} index={doc.image ?? 0} active={active} onIndex={(image) => onDoc({ ...doc, image })} />
  }
}

// Safari's tab bar, always showing. Every tab stays mounted, so switching back doesn't reload it
function BrowserTabs({ doc, active, onDoc }: { doc: Doc; active: boolean; onDoc: (doc: Doc | null) => void }) {
  const tabs = doc.tabs ?? [doc.slug]
  return (
    <div className="flex h-full flex-col">
      <div role="tablist" className="flex shrink-0 gap-1 border-b border-black/[0.07] px-2 py-1.5 dark:border-white/10">
        {tabs.map((slug) => {
          const label = project(slug)!.site.label
          const selected = slug === doc.slug
          return (
            <div
              key={slug}
              className={cn(
                "group/tab relative flex h-7 min-w-0 flex-1 items-center justify-center rounded-md text-[0.75rem]",
                selected ? "bg-black/[0.07] font-medium dark:bg-white/[0.12]" : "text-neutral-500 hover:bg-black/[0.04] dark:text-neutral-400 dark:hover:bg-white/[0.06]"
              )}
            >
              <button
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => onDoc({ ...doc, slug })}
                className="h-full min-w-0 flex-1 truncate px-7 outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
              >
                {label}
              </button>
              <button
                type="button"
                aria-label={`Close ${label}`}
                onClick={() => onDoc(closeTab(doc, slug))}
                className="absolute left-1.5 flex size-4 items-center justify-center rounded-sm opacity-0 outline-none group-hover/tab:opacity-100 hover:bg-black/10 focus-visible:opacity-100 dark:hover:bg-white/15"
              >
                <X aria-hidden className="size-3" strokeWidth={2.25} />
              </button>
            </div>
          )
        })}
      </div>
      <div className="relative min-h-0 flex-1">
        {tabs.map((slug) => (
          <div key={slug} hidden={slug !== doc.slug} className="absolute inset-0">
            <Browser project={project(slug)!} active={active} />
          </div>
        ))}
      </div>
    </div>
  )
}

export { Desktop }

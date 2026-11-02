"use client"

import * as React from "react"
import { animate, motion, useMotionValue, useTransform } from "motion/react"
import { Search as SearchIcon } from "lucide-react"

import { AppContent } from "@/components/ios/app-content"
import { AppIcon, iosTitle, OPENS } from "@/components/ios/app-icon"
import { AppView } from "@/components/ios/app-view"
import { ControlCenter } from "@/components/ios/control-center"
import { IpadWindows, useIpadWindows } from "@/components/ios/ipad-windows"
import { ReadMeIcon } from "@/components/ios/read-me-icon"
import { Search } from "@/components/ios/search"
import { ToolsFolder, ToolsFolderIcon } from "@/components/ios/tools-folder"
import { StatusBar } from "@/components/ios/status-bar"
import { OPEN_FROM_CARD, type CardOpen } from "@/components/macos/profile-widget"
import { appById as findApp, apps, type App } from "@/lib/apps"
import type { Doc } from "@/lib/case-studies"
import { deviceFor, paginate, rubberband, snapPage, type Tile } from "@/lib/ios"
import { spring } from "@/lib/springs"
import { BEST_WORK } from "@/lib/tour"
import { cn } from "@/lib/utils"

type Widgets = { profile: React.ReactNode; clock: React.ReactNode; spotify: React.ReactNode }

// The case studies' Read Mes, one tap away as on the Mac's desktop (desktop-files.tsx), not only inside Files
const READ_MES: Record<string, string> = { "readme:papermap": "Papermap", "readme:renmo-flow": "Renmo", "readme:balliq": "BalliQ" }
const WORK = Object.keys(READ_MES)

// What each device's home screen holds, in order. "widget:" tiles are the Mac's desktop widgets, two rows tall;
// "folder:tools" is the tools I use (tools-folder.tsx); "readme:" tiles are READ_MES.
// iPhone leaves the Mac-only tools (Terminal, Cursor) off; iPad keeps them and pins its widgets in a side column
const LAYOUT = {
  iphone: {
    tiles: ["widget:profile", ...WORK, "about", "contacts", "resume", "notes", "calendar", "folder:tools", "widget:clock", "widget:spotify"],
    // Four, like iOS. Projects sits here so the work is one tap away on every page
    dock: ["projects", "contact", "links", "settings"],
    recent: [],
  },
  ipad: {
    tiles: [...WORK, "about", "contacts", "resume", "notes", "calendar", "terminal", "cursor", "folder:tools"],
    dock: ["projects", "contact", "links", "assistant", "settings"],
    recent: ["resume"], // after the divider, like iPadOS's recent apps
  },
}
// Apps neither device shows; Search leaves them out too. The tools live in the Tools folder instead. Pages is the
// Mac's: a Read Me opens in Files here
const TOOL_IDS = apps.filter((app) => app.tool).map((app) => app.id)
const HIDDEN = {
  iphone: ["terminal", "cursor", "trash", "pages", ...TOOL_IDS],
  ipad: ["trash", "pages", ...TOOL_IDS],
}

const appById = (id: string) => findApp(id) as App
// Ask Me sits in the iPad's Dock only once it's live (ASK_ME_LIVE in lib/apps.ts)
const inDock = (ids: string[]) => ids.filter((id) => findApp(id))

// Which shell this screen gets (lib/ios.ts). The server can't know, so it guesses the iPhone: the home screen's
// first page is then in the HTML instead of waiting on JavaScript. GUESS hides it on a Mac or a tablet-sized screen
// (the same tests as deviceFor) until the browser decides
function subscribeToViewport(onChange: () => void) {
  window.addEventListener("resize", onChange)
  return () => window.removeEventListener("resize", onChange)
}
const useDevice = () =>
  React.useSyncExternalStore(
    subscribeToViewport,
    () => deviceFor(window.innerWidth, window.innerHeight, matchMedia("(pointer: fine)").matches),
    () => "guess" as const
  )
const GUESS = "contents macos:hidden [@media(min-width:600px)_and_(min-height:600px)]:hidden"

// The phone and tablet shells (DESIGN.md §7). Renders nothing on the Mac, where Desktop takes over. The wrapper stays
// put when the guess is confirmed, so the iPhone's home screen isn't remounted
function HomeScreen({ widgets }: { widgets: Widgets }) {
  const device = useDevice()
  if (device === "macos") {
    return null
  }
  return (
    <div className={device === "guess" ? GUESS : "contents"}>
      <Home key={device === "ipad" ? "ipad" : "iphone"} ipad={device === "ipad"} widgets={widgets} />
    </div>
  )
}

function Home({ ipad, widgets }: { ipad: boolean; widgets: Widgets }) {
  const layout = LAYOUT[ipad ? "ipad" : "iphone"]
  const iconSize = ipad ? 68 : 60

  // The pages area decides how many icons fit, like iOS's grid filling the screen
  const areaRef = React.useRef<HTMLDivElement>(null)
  const [area, setArea] = React.useState<{ w: number; h: number } | null>(null)
  React.useLayoutEffect(() => {
    const el = areaRef.current!
    const observer = new ResizeObserver(() => setArea({ w: el.clientWidth, h: el.clientHeight }))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])
  const cols = ipad ? Math.max(4, Math.min(6, Math.floor((area?.w ?? 0) / 120))) : 4
  const rows = Math.max(2, Math.floor((area?.h ?? 0) / (ipad ? 116 : 96)))
  // A widget the page left out (Spotify before it's connected) takes no tile
  const tiles: Tile[] = layout.tiles
    .filter((id) => !id.startsWith("widget:") || widgets[id.slice("widget:".length) as keyof Widgets] != null)
    .map((id) => (id.startsWith("widget:") ? { id, rows: 2 } : { id }))
  // Before the area is measured (the server's render and hydration), the iPhone gets page one in CSS alone: auto-fill
  // makes floor(height / 96) rows, the count paginate() uses, and tiles past the last row are clipped. Measuring then
  // restyles the same nodes, so nothing is repainted and nothing moves. The iPad waits for its measurement, as before
  // The widgets after the name card wait for the measurement too: one half-clipped at the bottom would flash, and
  // when it does fit it lands below the icons, which moves nothing
  const unmeasured = ipad ? [] : [tiles.filter((tile) => !tile.rows || tile === tiles[0])]
  const pages = area ? paginate(tiles, cols, rows) : unmeasured

  const [page, setPage] = React.useState(0)
  const current = Math.min(page, pages.length - 1)
  const pageX = useMotionValue(0)
  const [paging, setPaging] = React.useState(false) // the Search pill shows page dots while you swipe, like iOS 26
  const pagingTimer = React.useRef<ReturnType<typeof setTimeout>>(undefined)

  const width = area?.w ?? 0
  const goTo = React.useCallback(
    (next: number, velocity = 0) => {
      setPage(next)
      setPaging(true)
      clearTimeout(pagingTimer.current)
      animate(pageX, -next * width, { ...spring.momentum, velocity }).then(() => {
        pagingTimer.current = setTimeout(() => setPaging(false), 900)
      })
    },
    [pageX, width]
  )
  // Rotating or resizing keeps you on the same page; a page that's mid-swipe is left to finish
  const settled = -current * width
  React.useEffect(() => {
    if (!pageX.isAnimating()) {
      pageX.set(settled)
    }
  }, [pageX, settled])

  // iPhone apps open full screen (`open`); iPad apps open in iPadOS 26 windows (components/ios/ipad-windows)
  const [open, setOpen] = React.useState<{ id: string; rect: DOMRect; question?: string; doc?: Doc } | null>(null)
  const wm = useIpadWindows()
  const openWindow = wm.open
  // A Read Me opens in Files, growing out of what was tapped on iPhone
  const openReadMe = React.useCallback(
    (slug: string, rect: DOMRect) => {
      const doc: Doc = { kind: "readme", slug }
      if (ipad) {
        openWindow("projects", { doc })
      } else {
        setOpen({ id: "projects", rect, doc })
      }
    },
    [ipad, openWindow]
  )
  // The name card's buttons: the best work, Contact or the resume, growing out of the button on iPhone
  React.useEffect(() => {
    const onCard = (e: Event) => {
      const { open, rect } = (e as CustomEvent<CardOpen>).detail
      if (open === "work") {
        openReadMe(BEST_WORK, rect)
      } else if (ipad) {
        openWindow(open)
      } else {
        setOpen({ id: open, rect })
      }
    }
    window.addEventListener(OPEN_FROM_CARD, onCard)
    return () => window.removeEventListener(OPEN_FROM_CARD, onCard)
  }, [openReadMe, ipad, openWindow])
  const [controlCenter, setControlCenter] = React.useState(false)
  const [search, setSearch] = React.useState(false)
  const [folder, setFolder] = React.useState(false)
  const closeFolder = React.useCallback(() => setFolder(false), []) // stable, so the folder's focus effect runs once
  const progress = useMotionValue(0) // the open app's, 0 (on its icon) → 1 (full screen)
  // The home screen zooms in behind an opening app and settles back as it closes, like iOS
  const homeScale = useTransform(progress, [0, 1], [1, 1.06])

  function launch(id: string, rect: DOMRect, question?: string) {
    if (OPENS.has(id) && ipad) {
      openWindow(id, question ? { question } : undefined)
    } else if (OPENS.has(id)) {
      setOpen({ id, rect, question })
    }
  }
  const closed = React.useCallback(() => {
    const id = open?.doc ? `readme:${open.doc.slug}` : open?.id
    setOpen(null)
    // Focus goes back to the icon that launched it (DESIGN.md §8)
    requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-ios-icon="${id}"]`)?.focus({ preventScroll: true }))
  }, [open])

  // One finger does three things here: sideways flips pages (1:1, rubber-banded at the ends), down from the
  // top-right corner opens Control Center, and down anywhere else opens Search. The pointer is only captured once the
  // direction is clear, so a plain tap still reaches the icon under it
  const gesture = React.useRef<{ id: number; x0: number; y0: number; axis: "x" | "y" | null; base: number } | null>(null)
  const handlers = {
    onPointerDown(event: React.PointerEvent) {
      if (event.button === 0 && !gesture.current) {
        gesture.current = { id: event.pointerId, x0: event.clientX, y0: event.clientY, axis: null, base: 0 }
      }
    },
    onPointerMove(event: React.PointerEvent<HTMLElement>) {
      const g = gesture.current
      if (!g || g.id !== event.pointerId) {
        return
      }
      const dx = event.clientX - g.x0
      if (!g.axis) {
        const dy = event.clientY - g.y0
        if (Math.hypot(dx, dy) < 10) {
          return
        }
        g.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y"
        event.currentTarget.setPointerCapture(event.pointerId)
        if (g.axis === "x") {
          // Catches a page that's still settling, from wherever it is (interruptible)
          pageX.stop()
          g.base = pageX.get() - dx
          clearTimeout(pagingTimer.current)
          setPaging(true)
        }
      }
      if (g.axis === "x") {
        const min = -(pages.length - 1) * width
        const x = g.base + dx
        pageX.set(x > 0 ? rubberband(x, width) : x < min ? min + rubberband(x - min, width) : x)
      }
    },
    onPointerUp(event: React.PointerEvent<HTMLElement>) {
      const g = gesture.current
      if (!g || g.id !== event.pointerId) {
        return
      }
      gesture.current = null
      if (g.axis === "x") {
        const velocity = pageX.getVelocity()
        goTo(snapPage(pageX.get(), velocity, width, current, pages.length), velocity)
      } else if (g.axis === "y" && event.clientY - g.y0 > 60) {
        const box = event.currentTarget.getBoundingClientRect()
        if (g.y0 - box.top < 60 && g.x0 > box.left + box.width * 0.6) {
          setControlCenter(true)
        } else {
          setSearch(true)
        }
      }
    },
    onPointerCancel(event: React.PointerEvent) {
      if (gesture.current?.id === event.pointerId) {
        if (gesture.current.axis === "x") {
          goTo(current)
        }
        gesture.current = null
      }
    },
  }

  const widgetNode = (id: string) => widgets[id.slice("widget:".length) as keyof Widgets]
  // One page's tiles: the measured pages and the unmeasured first page draw them alike
  const renderTiles = (pageTiles: Tile[]) =>
    pageTiles.map((tile) =>
      tile.rows ? (
        // A widget's slot closes up if it renders nothing
        <div key={tile.id} className="col-span-full row-span-2 flex items-center empty:hidden *:w-full">
          {widgetNode(tile.id)}
        </div>
      ) : (
        <div key={tile.id} className="flex items-center justify-center">
          {tile.id === "folder:tools" ? (
            <ToolsFolderIcon size={iconSize} onOpen={() => setFolder(true)} />
          ) : READ_MES[tile.id] ? (
            <ReadMeIcon slug={tile.id.slice("readme:".length)} label={READ_MES[tile.id]} size={iconSize} onOpen={openReadMe} />
          ) : (
            <AppIcon app={appById(tile.id)} size={iconSize} onOpen={launch} />
          )}
        </div>
      )
    )

  return (
    <>
      <motion.div
        {...handlers}
        inert={!!open || controlCenter || search || folder}
        style={{ scale: homeScale }}
        className="fixed inset-0 z-[5] flex touch-none flex-col pb-[env(safe-area-inset-bottom)] text-white select-none [-webkit-touch-callout:none]"
      >
        <StatusBar ipad={ipad} className="[text-shadow:0_0_6px_rgb(0_0_0/0.25)]" onControlCenter={() => setControlCenter(true)} />

        <div className={cn("flex min-h-0 flex-1", ipad && "gap-6 px-8 pt-4")}>
          {ipad && (
            // iPadOS pins widgets in a column beside the grid. In landscape they can outgrow it, so it scrolls on its
            // own like the Today View; touch-pan-y undoes the home screen's touch-none for this scroller only
            <div className="flex w-[364px] shrink-0 touch-pan-y flex-col gap-4 overflow-y-auto overscroll-contain pb-4 [scrollbar-width:none]">
              {Object.entries(widgets).map(([id, node]) => (
                <div key={id} className="empty:hidden">
                  {node}
                </div>
              ))}
            </div>
          )}

          <div ref={areaRef} role="region" aria-label="Home Screen" className="relative min-w-0 flex-1 overflow-hidden">
            <motion.div style={{ x: pageX }} className="flex h-full">
              {pages.map((tiles, i) => (
                <div
                  key={i}
                  aria-label={`Page ${i + 1} of ${pages.length}`}
                  role="group"
                  // Tabbing onto an icon on another page brings that page over
                  onFocus={() => i !== current && goTo(i)}
                  style={{
                    width: area ? width : "100%",
                    gridTemplateColumns: `repeat(${cols}, 1fr)`,
                    gridTemplateRows: area ? `repeat(${rows}, 1fr)` : "repeat(auto-fill, minmax(96px, 1fr))",
                    // Unmeasured, tiles past the last row go in zero-height rows (and are clipped), so they don't take
                    // the space the real rows stretch into
                    gridAutoRows: area ? undefined : 0,
                  }}
                  className={cn("grid h-full shrink-0", !ipad && "px-4", !area && "*:overflow-hidden")}
                >
                  {renderTiles(tiles)}
                </div>
              ))}
            </motion.div>
          </div>
        </div>

        {/* iOS 26's Search pill sits where the page dots were; it shows the dots while you swipe */}
        <div className="flex h-12 shrink-0 items-center justify-center">
          <button
            type="button"
            onClick={() => setSearch(true)}
            aria-label="Search"
            className="material-dock flex h-8 items-center gap-1.5 rounded-full px-3.5 text-[0.8125rem] font-semibold outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            {paging && pages.length > 1 ? (
              <span className="flex gap-2 px-1">
                {pages.map((_, i) => (
                  <span key={i} className={cn("size-[7px] rounded-full", i === current ? "bg-white" : "bg-white/40")} />
                ))}
              </span>
            ) : (
              <>
                <SearchIcon aria-hidden className="size-3.5" strokeWidth={2.75} />
                Search
              </>
            )}
          </button>
        </div>

        <nav
          aria-label="Dock"
          className={cn(
            "material-dock mb-2 flex shrink-0 items-center",
            ipad ? "mx-auto mb-4 gap-5 rounded-[32px] px-4 py-3.5" : "mx-3 justify-around rounded-[36px] py-4"
          )}
        >
          {inDock(layout.dock).map((id) => (
            <AppIcon key={id} app={appById(id)} size={iconSize} label={false} onOpen={launch} />
          ))}
          {layout.recent.length > 0 && <span aria-hidden className="h-12 w-px bg-white/40" />}
          {layout.recent.map((id) => (
            <AppIcon key={id} app={appById(id)} size={iconSize} label={false} onOpen={launch} />
          ))}
        </nav>
      </motion.div>

      {open && (
        <AppView key={open.id} title={iosTitle(appById(open.id))} rect={open.rect} progress={progress} ipad={ipad} onClosed={closed}>
          {/* An app's code loads on first open; this keeps that wait inside the app, not the whole home screen */}
          <React.Suspense fallback={null}>
            <AppContent id={open.id} wide={ipad} doc={open.doc} question={open.question} />
          </React.Suspense>
        </AppView>
      )}
      {ipad && <IpadWindows wm={wm} inert={controlCenter || search || folder} />}
      <ToolsFolder open={folder} ipad={ipad} onClose={closeFolder} />
      <ControlCenter open={controlCenter} onClose={() => setControlCenter(false)} />
      <Search open={search} hidden={HIDDEN[ipad ? "ipad" : "iphone"]} onClose={() => setSearch(false)} onOpen={launch} />
    </>
  )
}

export { HomeScreen }

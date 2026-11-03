"use client"

import * as React from "react"
import { animate, motion, useMotionValue, useTransform } from "motion/react"

import { AppContent } from "@/components/ios/app-content"
import { AppIcon, iosTitle, OPENS } from "@/components/ios/app-icon"
import { AppView } from "@/components/ios/app-view"
import { ControlCenter } from "@/components/ios/control-center"
import { Dock } from "@/components/ios/dock"
import { IpadWindows, useIpadWindows, type Opening } from "@/components/ios/ipad-windows"
import { ReadMeIcon } from "@/components/ios/read-me-icon"
import { Search } from "@/components/ios/search"
import { ToolsFolder, ToolsFolderIcon } from "@/components/ios/tools-folder"
import { StatusBar } from "@/components/ios/status-bar"
import { OPEN_FROM_CARD, type CardOpen } from "@/components/macos/profile-widget"
import { appById as findApp, apps, type App } from "@/lib/apps"
import type { Doc } from "@/lib/case-studies"
import { deviceFor, pack, paginate, rubberband, snapPage, type Tile } from "@/lib/ios"
import { spring } from "@/lib/springs"
import { BEST_WORK } from "@/lib/tour"
import { cn } from "@/lib/utils"

type Widgets = { profile: React.ReactNode; clock: React.ReactNode; spotify: React.ReactNode }
// A tile and, on iPad, the cell pack() put it in
type Placed = Tile & { row?: number; col?: number }

// The case studies' Read Mes, one tap away as on the Mac's desktop (desktop-files.tsx), not only inside Files
const READ_MES: Record<string, string> = { "readme:papermap": "Papermap", "readme:renmo-flow": "Renmo", "readme:balliq": "BalliQ" }
const WORK = Object.keys(READ_MES)

// What each device's home screen holds, in order. "widget:" tiles are the Mac's desktop widgets, two rows tall: the
// iPhone's span the width, the iPad's are blocks among the icons like iPadOS 15+ (pack in lib/ios.ts);
// "folder:tools" is the tools I use (tools-folder.tsx); "readme:" tiles are READ_MES.
// iPhone leaves the Mac-only tools (Terminal, Cursor) off; iPad keeps them
const LAYOUT = {
  iphone: {
    tiles: ["widget:profile", ...WORK, "about", "contacts", "resume", "notes", "calendar", "folder:tools", "widget:clock", "widget:spotify"],
    // Four, like iOS. Projects sits here so the work is one tap away on every page
    dock: ["projects", "contact", "links", "settings"],
    recent: [],
  },
  ipad: {
    tiles: ["widget:profile", "widget:clock", "widget:spotify", ...WORK, "about", "contacts", "resume", "notes", "calendar", "terminal", "cursor", "folder:tools"],
    dock: ["projects", "contact", "links", "assistant", "settings"],
    recent: ["resume"], // after the divider, like iPadOS's recent apps; Preview joins them while it's open
  },
}
// Apps neither device shows; Search leaves them out too. The tools live in the Tools folder instead. Pages is the
// Mac's: a Read Me opens in Files or Preview here. Preview opens with a file, and joins the iPad's Dock while open
const TOOL_IDS = apps.filter((app) => app.tool).map((app) => app.id)
const HIDDEN = {
  iphone: ["terminal", "cursor", "trash", "pages", "preview", ...TOOL_IDS],
  ipad: ["trash", "pages", "preview", ...TOOL_IDS],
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
    () =>
      deviceFor(
        window.innerWidth,
        window.innerHeight,
        matchMedia("(pointer: fine)").matches,
        Math.min(screen.width, screen.height)
      ),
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
  // Each page carries its own side margin (px-8 iPad, px-4 iPhone), inside the clipping area, so a widget's shadow at
  // the edge isn't cut off square
  const gridWidth = (area?.w ?? 0) - (ipad ? 64 : 32)
  const cols = ipad ? Math.max(4, Math.min(6, Math.floor(gridWidth / 120))) : 4
  // The iPad's grid is at most six rows, like iPadOS's, so a tall portrait screen spreads them out instead of packing
  // everything into its top third
  const rows = Math.max(2, Math.min(ipad ? 6 : Infinity, Math.floor((area?.h ?? 0) / (ipad ? 110 : 96))))
  // An iPad widget is as many columns as it takes to be 340px wide inside its slot's padding (px-2): the narrowest the
  // name card's buttons fit on one line. Two on a landscape iPad, three in portrait
  const widgetCols = Math.min(cols, Math.ceil((340 + 16) / (gridWidth / cols)))
  // A widget the page left out (Spotify before it's connected) takes no tile
  const tiles: Tile[] = layout.tiles
    .filter((id) => !id.startsWith("widget:") || widgets[id.slice("widget:".length) as keyof Widgets] != null)
    .map((id) => (id.startsWith("widget:") ? { id, rows: 2, ...(ipad && { cols: widgetCols }) } : { id }))
  // Before the area is measured (the server's render and hydration), the iPhone gets page one in CSS alone: auto-fill
  // makes floor(height / 96) rows, the count paginate() uses, and tiles past the last row are clipped. Measuring then
  // restyles the same nodes, so nothing is repainted and nothing moves. The iPad waits for its measurement, as before
  // The widgets after the name card wait for the measurement too: one half-clipped at the bottom would flash, and
  // when it does fit it lands below the icons, which moves nothing
  const unmeasured = ipad ? [] : [tiles.filter((tile) => !tile.rows || tile === tiles[0])]
  const pages: Placed[][] = area ? (ipad ? pack(tiles, cols, rows) : paginate(tiles, cols, rows)) : unmeasured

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
  const [open, setOpen] = React.useState<{ id: string; rect: DOMRect; question?: string; doc?: Doc; place?: string } | null>(null)
  const wm = useIpadWindows()
  const { open: openApp } = wm // stable, so what opens windows doesn't change every render
  // Resume.pdf is a file on iPad, so it opens in Preview, like the Read Mes
  const openWindow = React.useCallback(
    (id: string, opening?: Opening) => (id === "resume" ? openApp("preview", { resume: true }) : openApp(id, opening)),
    [openApp]
  )
  // A Read Me opens in Preview on iPad, and in Files on iPhone, growing out of what was tapped
  const openReadMe = React.useCallback(
    (slug: string, rect: DOMRect) => {
      const doc: Doc = { kind: "readme", slug }
      if (ipad) {
        openWindow("preview", { doc })
      } else {
        setOpen({ id: "projects", rect, doc })
      }
    },
    [ipad, openWindow]
  )
  // The name card's buttons: the best work, every project, Contact or the resume, growing out of the button on iPhone
  React.useEffect(() => {
    const onCard = (e: Event) => {
      const { open, rect } = (e as CustomEvent<CardOpen>).detail
      if (open === "work") {
        openReadMe(BEST_WORK, rect)
      } else if (open === "projects") {
        // All projects: Files, opened on Case Studies
        if (ipad) {
          openWindow("projects", { place: "case" })
        } else {
          setOpen({ id: "projects", rect, place: "case" })
        }
      } else if (ipad) {
        openWindow(open)
      } else {
        setOpen({ id: open, rect })
      }
    }
    window.addEventListener(OPEN_FROM_CARD, onCard)
    return () => window.removeEventListener(OPEN_FROM_CARD, onCard)
  }, [openReadMe, ipad, openWindow])
  const dockRef = React.useRef<HTMLDivElement>(null)
  const [dockCovered, setDockCovered] = React.useState(false)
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
  // The iPad places each tile in its cell (pack); the iPhone's flow in order
  const place = (tile: Placed): React.CSSProperties | undefined =>
    tile.row === undefined
      ? undefined
      : {
          gridRow: `${tile.row + 1} / span ${tile.rows ?? 1}`,
          gridColumn: `${tile.col! + 1} / span ${Math.min(tile.cols ?? 1, cols)}`,
        }
  // One page's tiles: the measured pages and the unmeasured first page draw them alike
  const renderTiles = (pageTiles: Placed[]) =>
    pageTiles.map((tile) =>
      tile.rows ? (
        // A widget's slot closes up if it renders nothing
        <div
          key={tile.id}
          style={place(tile)}
          className={cn("flex items-center empty:hidden *:w-full", ipad ? "px-2" : "col-span-full row-span-2")}
        >
          {widgetNode(tile.id)}
        </div>
      ) : (
        <div key={tile.id} style={place(tile)} className="flex items-center justify-center">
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

  const dock = (
    <Dock
      ref={dockRef}
      ipad={ipad}
      apps={inDock(layout.dock).map(appById)}
      // Preview joins the recent apps while it has a window open, and leaves when that window closes
      recent={[...layout.recent, ...(wm.windows.some((w) => w.app === "preview") ? ["preview"] : [])].map(appById)}
      iconSize={iconSize}
      pages={pages.length}
      current={current}
      paging={paging}
      covered={dockCovered}
      inert={controlCenter || search || folder}
      onSearch={() => setSearch(true)}
      onOpen={launch}
    />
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

        <div className={cn("flex min-h-0 flex-1", ipad && "pt-4")}>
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
                  className={cn("grid h-full shrink-0", ipad ? "px-8" : "px-4", !area && "*:overflow-hidden")}
                >
                  {renderTiles(tiles)}
                </div>
              ))}
            </motion.div>
          </div>
        </div>

        {/* The iPad's Dock floats above its windows (rendered below); this keeps its place in the column */}
        {ipad ? <div aria-hidden className="h-[160px] shrink-0" /> : dock}
      </motion.div>

      {open && (
        <AppView key={open.id} title={iosTitle(appById(open.id))} rect={open.rect} progress={progress} ipad={ipad} onClosed={closed}>
          {/* An app's code loads on first open; this keeps that wait inside the app, not the whole home screen */}
          <React.Suspense fallback={null}>
            <AppContent id={open.id} wide={ipad} doc={open.doc} question={open.question} place={open.place} />
          </React.Suspense>
        </AppView>
      )}
      {ipad && <IpadWindows wm={wm} inert={controlCenter || search || folder} dockRef={dockRef} onDockCovered={setDockCovered} />}
      {ipad && dock}
      <ToolsFolder open={folder} ipad={ipad} onClose={closeFolder} />
      <ControlCenter open={controlCenter} onClose={() => setControlCenter(false)} />
      <Search open={search} hidden={HIDDEN[ipad ? "ipad" : "iphone"]} onClose={() => setSearch(false)} onOpen={launch} />
    </>
  )
}

export { HomeScreen }

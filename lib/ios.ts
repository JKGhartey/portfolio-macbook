// The phone and tablet shells (DESIGN.md §2, §7): which one renders, how the home screen splits into pages,
// and how a page swipe settles

type Device = "macos" | "ipad" | "iphone"

// Precise pointer on a wide screen is the Mac (MACOS_SHELL). Otherwise the shorter side decides, so an iPad
// stays an iPad and a phone stays a phone when rotated. On touch that's the screen's shorter side (`screenShort`),
// not the window's: the on-screen keyboard takes ~350px off the window's height, and an iPad in landscape would turn
// into an iPhone mid-typing, throwing away Search and every open window. The window's width still caps it, so a
// narrow Split View slice gets the phone layout
function deviceFor(width: number, height: number, finePointer: boolean, screenShort = Math.min(width, height)): Device {
  if (finePointer && width >= 1024) {
    return "macos"
  }
  const shorter = finePointer ? Math.min(width, height) : Math.min(width, screenShort)
  return shorter >= 600 ? "ipad" : "iphone"
}

// A widget (rows set) takes whole rows of its own on iPhone (paginate); on iPad it's a block `cols` wide (pack). An app
// takes one cell
type Tile = { id: string; rows?: number; cols?: number }

// Fills each page row by row and starts a new page when the next tile wouldn't fit, like iOS
function paginate<T extends Tile>(tiles: T[], cols: number, rows: number): T[][] {
  const pages: T[][] = [[]]
  let used = 0 // rows started on the current page
  let col = 0 // next free column in the last row (0: no partly filled row)

  for (const tile of tiles) {
    const extra = tile.rows ?? (col === 0 ? 1 : 0)
    if (used + extra > rows && pages.at(-1)!.length) {
      pages.push([])
      used = 0
      col = 0
    }
    if (tile.rows) {
      used += tile.rows
      col = 0
    } else {
      used += col === 0 ? 1 : 0
      col = (col + 1) % cols
    }
    pages.at(-1)!.push(tile)
  }
  return pages
}

// Widgets stack this many high before starting the next column
const STACK = 2

// The iPad's grid, like iPadOS 15+: widgets are blocks among the icons. A widget takes the first free spot down the
// columns, at most STACK high, so they stack down the left and then start the next column; an icon takes the first free
// spot row by row, so icons fill in beside and below them. A tile that doesn't fit starts the next page, and the tiles
// after it follow it there, so the order reads on across pages. Each tile comes back with its cell (`row`, `col`)
function pack<T extends Tile>(tiles: T[], cols: number, rows: number): (T & { row: number; col: number })[][] {
  const pages: (T & { row: number; col: number })[][] = [[]]
  let taken = new Set<string>()
  const free = (row: number, col: number, w: number, h: number) => {
    for (let r = row; r < row + h; r++) {
      for (let c = col; c < col + w; c++) {
        if (r >= rows || c >= cols || taken.has(`${r},${c}`)) {
          return false
        }
      }
    }
    return true
  }
  const spot = (w: number, h: number) => {
    if (w > 1 || h > 1) {
      const depth = Math.max(h, Math.min(rows, STACK * h)) // a stack too tall for the page is as tall as one widget
      for (let col = 0; col < cols; col++) {
        for (let row = 0; row + h <= depth; row++) {
          if (free(row, col, w, h)) {
            return { row, col }
          }
        }
      }
      return null
    }
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        if (free(row, col, w, h)) {
          return { row, col }
        }
      }
    }
    return null
  }

  for (const tile of tiles) {
    const w = Math.min(tile.cols ?? 1, cols)
    const h = Math.min(tile.rows ?? 1, rows)
    let at = spot(w, h)
    if (!at) {
      pages.push([])
      taken = new Set()
      at = { row: 0, col: 0 }
    }
    for (let r = at.row; r < at.row + h; r++) {
      for (let c = at.col; c < at.col + w; c++) {
        taken.add(`${r},${c}`)
      }
    }
    pages.at(-1)!.push({ ...tile, ...at })
  }
  return pages
}

// Where a flick would coast to, from DESIGN.md §5.2 (UIScrollView's normal deceleration rate)
const project = (velocity: number, rate = 0.998) => ((velocity / 1000) * rate) / (1 - rate)

// Past an edge the page follows the finger less and less, like iOS
const rubberband = (overshoot: number, size: number) =>
  (overshoot * size * 0.55) / (size + 0.55 * Math.abs(overshoot))

// Page to settle on after a swipe: where the flick would coast to, one page at most per swipe like iOS
function snapPage(x: number, velocity: number, width: number, current: number, count: number) {
  const target = Math.round(-(x + project(velocity)) / width)
  const step = Math.max(current - 1, Math.min(current + 1, target))
  return Math.max(0, Math.min(count - 1, step))
}

// The Dock's recent apps, after its divider. Preview joins while it has a window open, and takes Resume's spot:
// Resume is only Preview opened on the CV, and iPadOS shows an app in the Dock once
const dockRecent = (recent: string[], previewOpen: boolean) =>
  previewOpen ? [...recent.filter((id) => id !== "resume"), "preview"] : recent

export { deviceFor, dockRecent, pack, paginate, project, rubberband, snapPage, type Device, type Tile }

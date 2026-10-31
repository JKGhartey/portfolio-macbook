// macOS's Genie minimize effect. The DOM can't be mesh-warped live, so the window is frozen into clones, each
// clipped to one horizontal strip, and every strip is projected onto a trapezoid that follows two S-curves into
// the Dock icon. Strips share edges, so the outline stays continuous.

type Rect = { left: number; top: number; right: number; bottom: number }
type Point = [number, number]

const clamp01 = (x: number) => Math.min(Math.max(x, 0), 1)
const smooth = (x: number) => x * x * (3 - 2 * x)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

// Window shape at progress p (0 = window, 1 = icon). First the bottom edge pinches toward the Dock along the curves,
// then the top slides down the funnel after it; the overlap keeps it one fluid motion
function genieShape(p: number, win: Rect, icon: Rect) {
  const bend = smooth(clamp01(p / 0.4))
  const top = lerp(win.top, icon.top, smooth(clamp01((p - 0.25) / 0.75)))
  const bottom = lerp(win.bottom, icon.bottom, smooth(clamp01(p / 0.6)))
  const span = Math.max(icon.top - win.top, 1) // the funnel runs from the window's top edge down to the icon

  function edges(y: number): [number, number] {
    const s = smooth(clamp01((y - win.top) / span)) * bend
    return [lerp(win.left, icon.left, s), lerp(win.right, icon.right, s)]
  }

  return { top, bottom, edges }
}

// CSS matrix3d that projects a w×h box onto the quad [top-left, top-right, bottom-right, bottom-left] (Heckbert's square-to-quad)
function quadMatrix(
  w: number,
  h: number,
  [[x0, y0], [x1, y1], [x2, y2], [x3, y3]]: Point[]
) {
  const dx1 = x1 - x2,
    dx2 = x3 - x2,
    dx3 = x0 - x1 + x2 - x3
  const dy1 = y1 - y2,
    dy2 = y3 - y2,
    dy3 = y0 - y1 + y2 - y3
  const det = dx1 * dy2 - dx2 * dy1
  const g = (dx3 * dy2 - dx2 * dy3) / det
  const k = (dx1 * dy3 - dx3 * dy1) / det
  return [
    (x1 - x0 + g * x1) / w,
    (y1 - y0 + g * y1) / w,
    0,
    g / w,
    (x3 - x0 + k * x3) / h,
    (y3 - y0 + k * y3) / h,
    0,
    k / h,
    0,
    0,
    1,
    0,
    x0,
    y0,
    0,
    1,
  ]
}

// Freezes `surface` (laid out at `win`, viewport coords) into strips over the page. render(p) draws a frame.
function createGenie(surface: HTMLElement, win: Rect, icon: Rect) {
  const width = win.right - win.left
  const height = win.bottom - win.top
  // Trade-off: every strip is a full clone, ~2ms each before the first frame (Finder, dev build). 24 keeps the curves smooth
  // and the start under ~3 frames; rasterize once to a canvas/WebGL mesh if windows get much heavier
  const count = Math.min(24, Math.max(12, Math.round(height / 22)))
  const strip = height / count

  const overlay = document.createElement("div")
  overlay.dataset.genie = ""
  overlay.inert = true
  overlay.setAttribute("aria-hidden", "true")
  // Above every window (they stack from z-index 10). One drop shadow over all strips, so it bends with the window
  overlay.style.cssText =
    "position:fixed;inset:0;z-index:40;pointer-events:none;filter:drop-shadow(0 14px 28px rgb(0 0 0/0.32))"
  // A frozen picture: no per-strip backdrop blurs (the sidebar is near-opaque anyway) and no replayed CSS animations
  const style = document.createElement("style")
  style.textContent =
    "[data-genie] *{backdrop-filter:none!important;animation:none!important;transition:none!important}"
  overlay.append(style)

  // cloneNode drops scroll positions, so note which elements were scrolled
  const source = surface.querySelectorAll("*")
  const scrolled = [...source.keys()].filter(
    (i) => source[i].scrollTop || source[i].scrollLeft
  )

  const strips = Array.from({ length: count }, (_, i) => {
    const el = document.createElement("div")
    // +1px so neighbours overlap and no hairline seams show between them
    el.style.cssText = `position:absolute;left:0;top:0;width:${width}px;height:${strip + 1}px;overflow:hidden;transform-origin:0 0;will-change:transform`
    const copy = surface.cloneNode(true) as HTMLElement
    copy.style.cssText += `;position:absolute;left:0;top:${-i * strip}px;width:${width}px;height:${height}px;transform:none;opacity:1;box-shadow:none`
    el.append(copy)
    overlay.append(el)
    return { el, copy }
  })
  document.body.append(overlay)

  for (const { copy } of strips) {
    const nodes = copy.querySelectorAll("*")
    for (const i of scrolled) {
      nodes[i].scrollTop = source[i].scrollTop
      nodes[i].scrollLeft = source[i].scrollLeft
    }
  }

  function render(p: number) {
    const { top, bottom, edges } = genieShape(p, win, icon)
    strips.forEach(({ el }, i) => {
      const y0 = lerp(top, bottom, (i * strip) / height)
      const y1 = lerp(top, bottom, (i * strip + strip + 1) / height)
      const [l0, r0] = edges(y0)
      const [l1, r1] = edges(y1)
      el.style.transform = `matrix3d(${quadMatrix(width, strip + 1, [
        [l0, y0],
        [r0, y0],
        [r1, y1],
        [l1, y1],
      ]).join()})`
    })
    // Swallowed by the icon over the last few frames
    overlay.style.opacity = String(1 - clamp01((p - 0.85) / 0.15))
  }

  return { render, destroy: () => overlay.remove() }
}

export { createGenie, genieShape, quadMatrix, type Rect }

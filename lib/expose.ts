// Show All Windows (App Exposé) layout: open windows share a grid between the menu bar and the Dock, centred row by
// row; minimized windows sit in a row of thumbnails above the Dock. Each window fits itself into its slot.

type Slot = { left: number; top: number; width: number; height: number }

const MENU_BAR = 34
const DOCK = 90 // Dock plus its gap
const THUMBS = 150 // the minimized row, when there is one
const GAP = 24

function exposeSlots(
  open: number,
  minimized: number,
  width: number,
  height: number
) {
  const area = {
    left: 48,
    top: MENU_BAR + GAP,
    right: width - 48,
    bottom: height - DOCK - (minimized ? THUMBS : 0),
  }
  const cols = Math.ceil(Math.sqrt(open))
  const rows = Math.ceil(open / cols)
  const cellWidth = (area.right - area.left) / cols
  const cellHeight = (area.bottom - area.top) / rows

  const openSlots: Slot[] = Array.from({ length: open }, (_, i) => {
    const row = Math.floor(i / cols)
    const inRow = row === rows - 1 ? open - row * cols : cols // a short last row is centred
    const indent = ((cols - inRow) * cellWidth) / 2
    return {
      left: area.left + indent + (i % cols) * cellWidth + GAP / 2,
      top: area.top + row * cellHeight + GAP / 2,
      width: cellWidth - GAP,
      height: cellHeight - GAP,
    }
  })

  const thumb = { width: 200, height: 120 }
  const rowLeft =
    (width - (minimized * thumb.width + (minimized - 1) * GAP)) / 2
  const minimizedSlots: Slot[] = Array.from({ length: minimized }, (_, i) => ({
    left: rowLeft + i * (thumb.width + GAP),
    top: height - DOCK - THUMBS + (THUMBS - thumb.height) / 2,
    ...thumb,
  }))

  return { open: openSlots, minimized: minimizedSlots }
}

export { exposeSlots, type Slot }

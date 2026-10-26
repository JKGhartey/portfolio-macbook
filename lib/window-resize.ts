// Smallest a window gets: Finder's toolbar still fits with its title truncated
const MIN_WIDTH = 640
const MIN_HEIGHT = 300

// Where a resize started: which edge or corner ("n", "se", ...), the size and the drag offset at the press
type ResizeStart = { edge: string; width: number; height: number; x: number; y: number }

// The window's offset and size after the pointer has moved (dx, dy) since the press. Resizing from the left or top
// edge moves the offset too, so the opposite edge stays put. `minY` is the highest the top edge may go
function resizeFrame(start: ResizeStart, dx: number, dy: number, minY: number) {
  let { x, y, width, height } = start
  if (start.edge.includes("e")) {
    width = Math.max(MIN_WIDTH, start.width + dx)
  }
  if (start.edge.includes("w")) {
    width = Math.max(MIN_WIDTH, start.width - dx)
    x = start.x + start.width - width
  }
  if (start.edge.includes("s")) {
    height = Math.max(MIN_HEIGHT, start.height + dy)
  }
  if (start.edge.includes("n")) {
    // The top edge stops at the menu bar, like the title bar does when dragging
    y = Math.max(minY, start.y + start.height - Math.max(MIN_HEIGHT, start.height - dy))
    height = start.y + start.height - y
  }
  return { x, y, width, height }
}

export { MIN_HEIGHT, MIN_WIDTH, resizeFrame, type ResizeStart }

// iPadOS 26 windows (components/ios/ipad-windows): where one opens, how far it can be dragged, how the corner
// grabber resizes it, and when the Dock tucks away. Frames are in the windows' area: the screen below the status bar

type Frame = { x: number; y: number; width: number; height: number }
type Area = { width: number; height: number }

// Smallest a window gets: a phone-width column, enough for any app's list or form
const MIN_WIDTH = 320
const MIN_HEIGHT = 260
// The Search pill (48px), the iPad Dock (68px icons, 14px padding each side) and its 16px margin, at the bottom
const DOCK_ZONE = 160
// How far each new window steps down and right of the last, so none hides another exactly
const STEP = 28
// How much of a dragged window must stay on screen: enough of the top strip to grab it again
const KEEP_X = 80
const KEEP_Y = 44

// A new window: about two thirds of the area, centred, with each later one stepped down-right until the next step
// would leave the area, then back to the centre
function openFrame(area: Area, count: number): Frame {
  const width = Math.min(area.width, Math.max(MIN_WIDTH, Math.round(area.width * 0.62)))
  const height = Math.min(area.height, Math.max(MIN_HEIGHT, Math.round(area.height * 0.7)))
  const x0 = Math.round((area.width - width) / 2)
  const y0 = Math.round((area.height - height) / 2)
  const steps = Math.floor(Math.min(area.width - x0 - width, area.height - y0 - height) / STEP) + 1
  const k = count % Math.max(1, steps)
  return { x: x0 + k * STEP, y: y0 + k * STEP, width, height }
}

// What a window shows: full screen fills the area. Otherwise its frame, never bigger than the area (a frame from
// before a rotation can be), placed so its strip stays reachable: a window dragged low hangs off at its full size
function shownFrame(frame: Frame, full: boolean, area: Area): Frame {
  if (full) {
    return { x: 0, y: 0, ...area }
  }
  return clampFrame({ ...frame, width: Math.min(frame.width, area.width), height: Math.min(frame.height, area.height) }, area)
}

// iPadOS 26 tucks the Dock away while any window overlaps it. `dock` is the Dock's box in the same coordinates
function coversDock(frames: Frame[], dock: Frame): boolean {
  return frames.some(
    (f) => f.x < dock.x + dock.width && f.x + f.width > dock.x && f.y < dock.y + dock.height && f.y + f.height > dock.y
  )
}

// Where a dragged window may go: anywhere, as long as a grabbable piece of its top strip stays on screen
function clampFrame(frame: Frame, area: Area): Frame {
  return {
    ...frame,
    x: Math.min(area.width - KEEP_X, Math.max(KEEP_X - frame.width, frame.x)),
    y: Math.min(area.height - KEEP_Y, Math.max(0, frame.y)),
  }
}

// The bottom-right grabber: the top-left corner stays put, the size follows the finger within the minimum and the area
function resizeFrame(start: Frame, dx: number, dy: number, area: Area): Frame {
  return {
    ...start,
    width: Math.min(area.width - start.x, Math.max(MIN_WIDTH, start.width + dx)),
    height: Math.min(area.height - start.y, Math.max(MIN_HEIGHT, start.height + dy)),
  }
}

export { clampFrame, coversDock, DOCK_ZONE, MIN_HEIGHT, MIN_WIDTH, openFrame, resizeFrame, shownFrame, type Area, type Frame }

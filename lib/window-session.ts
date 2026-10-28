// The open windows live in sessionStorage: a refresh brings them back, a new tab or a later visit starts on a clean
// desktop. Bump the key's version when the saved window shape changes, so an old tab can't restore something stale
const KEY = "windows-v1"

type Frame = { left: number; top: number; width: number; height: number }

const isFrame = (f: unknown): f is Frame =>
  !!f && ["left", "top", "width", "height"].every((k) => Number.isFinite((f as Record<string, unknown>)[k]))

// Open windows that `known` accepts come back, back to front as saved; minimized ones don't. A bad frame is dropped,
// so the window opens at its default spot
function restoreWindows<W extends { id: number; app: string; frame?: Frame }>(
  saved: unknown,
  known: (w: W) => boolean
): W[] {
  return Array.isArray(saved)
    ? saved
        .filter((w) => w && typeof w.id === "number" && typeof w.app === "string" && w.state === "open" && known(w))
        .map((w) => (w.frame === undefined || isFrame(w.frame) ? w : { ...w, frame: undefined }))
    : []
}

// A frame saved on a bigger screen shrinks to fit and comes back on screen, below the 34px menu bar
function fitFrame(f: Frame, screenWidth: number, screenHeight: number): Frame {
  const width = Math.min(f.width, screenWidth)
  const height = Math.min(f.height, screenHeight - 34)
  return {
    width,
    height,
    left: Math.min(Math.max(f.left, 0), screenWidth - width),
    top: Math.min(Math.max(f.top, 34), screenHeight - height),
  }
}

// try/catch: storage can be blocked (private mode, disabled site data) or hold junk; the desktop then starts empty
function loadWindows<W extends { id: number; app: string; frame?: Frame }>(known: (w: W) => boolean): W[] {
  try {
    return restoreWindows(JSON.parse(sessionStorage.getItem(KEY) ?? "null"), known)
  } catch {
    return []
  }
}

// Nothing saved yet: a new tab, not a refresh after closing every window. Blocked storage counts as new
function freshSession() {
  try {
    return sessionStorage.getItem(KEY) === null
  } catch {
    return true
  }
}

function saveWindows(windows: unknown[]) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(windows))
  } catch {}
}

export { fitFrame, freshSession, loadWindows, restoreWindows, saveWindows, type Frame }

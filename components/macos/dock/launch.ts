// Lets launchFromDock open apps whose icon was removed from the Dock
let openRemoved: ((id: string) => void) | undefined

// The Dock registers how it opens an app, for apps it has no icon for
function setOpenRemoved(open: ((id: string) => void) | undefined) {
  openRemoved = open
}

// True while launchFromDock is clicking an icon, so the Desktop opens the app rather than treating it as a Dock click
// (which minimizes the app in front)
let launching = false

// Opens an app as clicking its Dock icon does (launch bounce included), for Spotlight, the tour, desktop files and
// Help → Contact. Unlike a Dock click it never minimizes: opening the app in front leaves it in front. An app removed
// from the Dock still opens
function launchFromDock(id: string) {
  const icon = document.querySelector<HTMLElement>(`[data-dock-id="${id}"]`)
  launching = true
  try {
    if (icon) {
      icon.click() // dispatches synchronously, so the Desktop's handler runs inside this flag
    } else {
      openRemoved?.(id)
    }
  } finally {
    launching = false
  }
}

const isLaunching = () => launching

export { isLaunching, launchFromDock, setOpenRemoved }

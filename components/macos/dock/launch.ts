// Lets launchFromDock open apps whose icon was removed from the Dock
let openRemoved: ((id: string) => void) | undefined

// The Dock registers how it opens an app, for apps it has no icon for
function setOpenRemoved(open: ((id: string) => void) | undefined) {
  openRemoved = open
}

// Opens an app exactly as clicking its Dock icon does (launch bounce included), for Spotlight and Help → Contact.
// An app removed from the Dock still opens
function launchFromDock(id: string) {
  const icon = document.querySelector<HTMLElement>(`[data-dock-id="${id}"]`)
  if (icon) {
    icon.click()
  } else {
    openRemoved?.(id)
  }
}

export { launchFromDock, setOpenRemoved }

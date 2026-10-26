// Menu bar menus as plain data, so the bar can render them and Help can search them
type MenuItem = {
  type: "item"
  label: string
  shortcut?: string
  disabled?: boolean
  checked?: boolean
  onSelect?: () => void
}
type MenuEntry =
  | MenuItem
  | { type: "separator" }
  | { type: "submenu"; label: string; items: MenuEntry[] }
type AppMenu = { label: string; items: MenuEntry[] }

// macOS Help search: every item whose name contains the query, greyed ones included, with the menus it sits in
function searchMenus(
  menus: AppMenu[],
  query: string
): { path: string[]; item: MenuItem }[] {
  const q = query.trim().toLowerCase()
  if (!q) {
    return []
  }

  function walk(
    items: MenuEntry[],
    path: string[]
  ): { path: string[]; item: MenuItem }[] {
    return items.flatMap((entry) => {
      if (entry.type === "submenu") {
        return walk(entry.items, [...path, entry.label])
      }
      return entry.type === "item" && entry.label.toLowerCase().includes(q)
        ? [{ path, item: entry }]
        : []
    })
  }

  return menus.flatMap((menu) => walk(menu.items, [menu.label]))
}

export { searchMenus, type AppMenu, type MenuEntry, type MenuItem }

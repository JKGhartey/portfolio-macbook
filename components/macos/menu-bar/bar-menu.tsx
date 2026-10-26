import * as React from "react"
import { Menu } from "@base-ui/react/menu"
import { Check, ChevronRight } from "lucide-react"

import type { MenuEntry } from "@/lib/menus"
import { cn } from "@/lib/utils"

import { POPUP, ROW, SEPARATOR, TITLE } from "./styles"

// One menu in the bar: its title, and the popup that drops from it
function BarMenu({
  title,
  label,
  onOpenChange,
  children,
}: {
  title: React.ReactNode
  label?: string
  onOpenChange?: (open: boolean) => void
  children: React.ReactNode
}) {
  return (
    <Menu.Root onOpenChange={onOpenChange}>
      <Menu.Trigger aria-label={label} className={TITLE}>
        {title}
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner
          align="start"
          sideOffset={5}
          className="z-50 outline-none"
        >
          <Menu.Popup className={POPUP}>{children}</Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}

// A menu's rows from lib/menus.ts entries: items, checkable items, separators and submenus
function Entries({ items }: { items: MenuEntry[] }) {
  // macOS keeps a check column in any menu that has checkable items, so labels line up
  const checks = items.some(
    (entry) => entry.type === "item" && entry.checked !== undefined
  )

  return items.map((entry, i) => {
    if (entry.type === "separator") {
      return <Menu.Separator key={i} className={SEPARATOR} />
    }

    if (entry.type === "submenu") {
      return (
        <Menu.SubmenuRoot key={entry.label}>
          <Menu.SubmenuTrigger className={ROW}>
            {checks && <span className="size-3.5 shrink-0" />}
            <span className="mr-auto">{entry.label}</span>
            <ChevronRight aria-hidden className="size-3.5 opacity-60" />
          </Menu.SubmenuTrigger>
          <Menu.Portal>
            <Menu.Positioner
              sideOffset={4}
              alignOffset={-4}
              className="z-50 outline-none"
            >
              <Menu.Popup className={POPUP}>
                <Entries items={entry.items} />
              </Menu.Popup>
            </Menu.Positioner>
          </Menu.Portal>
        </Menu.SubmenuRoot>
      )
    }

    const content = (
      <>
        {checks && (
          <Check
            aria-hidden
            className={cn("size-3.5 shrink-0", !entry.checked && "invisible")}
            strokeWidth={2.5}
          />
        )}
        <span className="mr-auto pr-6">{entry.label}</span>
        {entry.shortcut && (
          <span className="tracking-widest opacity-50">{entry.shortcut}</span>
        )}
      </>
    )

    return entry.checked === undefined ? (
      <Menu.Item
        key={i} // window lists can repeat a name
        className={ROW}
        disabled={entry.disabled}
        onClick={entry.onSelect}
      >
        {content}
      </Menu.Item>
    ) : (
      <Menu.CheckboxItem
        key={i} // window lists can repeat a name
        className={ROW}
        disabled={entry.disabled}
        checked={entry.checked}
        onCheckedChange={() => entry.onSelect?.()}
        closeOnClick
      >
        {content}
      </Menu.CheckboxItem>
    )
  })
}

export { BarMenu, Entries }

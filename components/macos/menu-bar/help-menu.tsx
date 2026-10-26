import * as React from "react"
import { Menu } from "@base-ui/react/menu"

import { OWNER } from "@/components/macos/about-panel"
import { launchFromDock } from "@/components/macos/dock"
import { searchMenus, type AppMenu } from "@/lib/menus"

import { BarMenu } from "./bar-menu"
import { ROW, SEPARATOR } from "./styles"

// macOS Help: a search field over the active app's menus, then a way to reach the owner
function HelpMenu({ menus }: { menus: AppMenu[] }) {
  const [query, setQuery] = React.useState("")
  const inputRef = React.useRef<HTMLInputElement>(null)
  const results = searchMenus(menus, query)

  return (
    <BarMenu
      title="Help"
      onOpenChange={(open) => {
        setQuery("")
        // macOS puts the cursor straight into Help's search field
        if (open) {
          requestAnimationFrame(() => inputRef.current?.focus())
        }
      }}
    >
      <div className="px-1.5 pt-0.5 pb-1">
        <input
          ref={inputRef}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          // Keep typing out of the menu's typeahead; arrows and Esc still drive the menu
          onKeyDown={(event) => {
            if (
              !["ArrowDown", "ArrowUp", "Escape", "Tab"].includes(event.key)
            ) {
              event.stopPropagation()
            }
          }}
          placeholder="Search"
          aria-label="Search menus"
          className="h-[22px] w-full rounded-[6px] bg-black/5 px-2 outline-none placeholder:text-neutral-500 focus:ring-2 focus:ring-selection/50 dark:bg-white/10"
        />
      </div>
      {results.map(({ path, item }) => (
        <Menu.Item
          key={[...path, item.label].join("/")}
          className={ROW}
          disabled={item.disabled}
          onClick={item.onSelect}
        >
          <span className="opacity-60">{path.join(" › ")} ›</span>
          {item.label}
        </Menu.Item>
      ))}
      {query.trim() && results.length === 0 && (
        <p className="px-2 py-1 opacity-50">No Results</p>
      )}
      <Menu.Separator className={SEPARATOR} />
      <Menu.Item className={ROW} onClick={() => launchFromDock("contact")}>
        Contact {OWNER.name.split(" ")[0]}
      </Menu.Item>
    </BarMenu>
  )
}

export { HelpMenu }

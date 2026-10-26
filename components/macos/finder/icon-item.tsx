import { cn } from "@/lib/utils"

import type { Entry } from "./entries"
import { EntryIcon } from "./entry-icon"

// Icon view's item: the icon on a rounded highlight, its name below
function IconItem({
  entry,
  selected,
  onSelect,
  onOpen,
}: {
  entry: Entry
  selected: boolean
  onSelect: () => void
  onOpen: () => void
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      onDoubleClick={onOpen}
      onKeyDown={(event) => event.key === "Enter" && onOpen()}
      className="group flex flex-col items-center gap-1.5 rounded-md p-1 outline-none"
    >
      <span
        className={cn(
          "flex h-[76px] w-[96px] items-center justify-center rounded-lg",
          selected && "bg-black/[0.08] dark:bg-white/[0.12]"
        )}
      >
        <EntryIcon entry={entry} size="icon" />
      </span>
      <span
        className={cn(
          "line-clamp-2 max-w-[108px] rounded-[4px] px-1 text-center text-[0.8125rem] leading-[1.25] wrap-break-word",
          selected ? "bg-selection text-white" : "group-focus-visible:ring-2 group-focus-visible:ring-primary/60"
        )}
      >
        {entry.name}
      </span>
    </button>
  )
}

export { IconItem }

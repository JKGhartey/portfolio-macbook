import { cn } from "@/lib/utils"

import type { Entry } from "./entries"
import { EntryIcon } from "./entry-icon"

const LIST_COLUMNS = "grid grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_110px] gap-3"

// Finder list view: striped rows, blue selection, Name + Comments + Kind columns
function ListRow({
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
  const muted = selected ? "text-white/85" : "text-neutral-500 dark:text-neutral-400"
  return (
    <button
      type="button"
      onClick={onSelect}
      onDoubleClick={onOpen}
      onKeyDown={(event) => event.key === "Enter" && onOpen()}
      className={cn(
        LIST_COLUMNS,
        "h-7 w-full items-center rounded-md px-3 text-left text-[0.8125rem] outline-none even:bg-black/[0.03] focus-visible:ring-2 focus-visible:ring-primary/60 dark:even:bg-white/[0.04]",
        selected && "bg-selection! text-white"
      )}
    >
      <span className="flex min-w-0 items-center gap-2">
        <EntryIcon entry={entry} size="row" />
        <span className="truncate">{entry.name}</span>
      </span>
      <span className={cn("truncate", muted)}>{entry.comment ?? ""}</span>
      <span className={cn("truncate", muted)}>{entry.kind}</span>
    </button>
  )
}

export { LIST_COLUMNS, ListRow }

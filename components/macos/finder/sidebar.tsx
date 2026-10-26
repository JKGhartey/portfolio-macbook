import { cn } from "@/lib/utils"

import { FAVOURITES, LOCATIONS, TAGS, TOP, type Place } from "./places"

// Translucent sidebar runs the full height; the traffic lights sit on top of it, like Finder
function Sidebar({ current, onPick }: { current: string; onPick: (id: string) => void }) {
  return (
    <aside className="material-sidebar relative w-[200px] shrink-0 text-[0.8125rem]">
      {/* Scroll edge under the traffic lights: items fade and blur as they scroll up beneath them, like Tahoe */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-14 bg-linear-to-b from-[var(--material-sidebar)] via-[var(--material-sidebar)] to-transparent backdrop-blur-[3px] [mask-image:linear-gradient(black_45%,transparent)]"
      />
      <div data-window-drag className="h-full overflow-y-auto px-2.5 pt-14 pb-3 [scrollbar-width:none]">
        <SidebarGroup places={TOP} current={current} onPick={onPick} />
        <SidebarGroup title="Favourites" places={FAVOURITES} current={current} onPick={onPick} />
        <SidebarGroup title="Locations" places={LOCATIONS} current={current} onPick={onPick} />
        <SidebarGroup title="Tags" places={TAGS} current={current} onPick={onPick} />
      </div>
    </aside>
  )
}

function SidebarGroup({
  title,
  places,
  current,
  onPick,
}: {
  title?: string
  places: Place[]
  current: string
  onPick: (id: string) => void
}) {
  return (
    <div className="mb-3">
      {title && <p className="px-2 pt-1 pb-1 text-[0.6875rem] font-semibold text-neutral-500 dark:text-neutral-400">{title}</p>}
      {places.map((p) => (
        <button
          key={p.id}
          type="button"
          onClick={() => onPick(p.id)}
          aria-current={current === p.id}
          title={p.hint}
          className={cn(
            "flex h-7 w-full items-center gap-2 rounded-lg px-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
            current === p.id && "bg-black/[0.07] font-medium dark:bg-white/[0.12]"
          )}
        >
          {p.icon ? (
            <p.icon
              className={cn(
                "size-4 shrink-0",
                p.muted ? "text-neutral-500 dark:text-[#B7B7BC]" : "text-tint"
              )}
              strokeWidth={1.75}
            />
          ) : (
            <span aria-hidden className={cn("mx-0.5 size-3 shrink-0 rounded-full", p.dot)} />
          )}
          <span className="truncate">{p.label}</span>
          {p.hint && <span className="sr-only">, {p.hint}</span>}
        </button>
      ))}
    </div>
  )
}

export { Sidebar }

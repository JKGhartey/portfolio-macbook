import {
  ArrowLeft,
  ArrowRight,
  Columns2,
  MessageSquare,
  PanelBottom,
  PanelLeft,
  Search,
  Settings,
} from "lucide-react"

// Cursor's own title bar, beside the Mac's traffic lights: the sidebar toggle, back/forward, the command center, and
// the layout controls (decorative)
function TitleBar({ sidebar, onToggleSidebar }: { sidebar: boolean; onToggleSidebar: () => void }) {
  return (
    <header data-window-drag className="relative flex h-8 shrink-0 items-center gap-2 pr-2 pl-[78px] text-[#a89984] select-none">
      <button
        type="button"
        aria-label={sidebar ? "Hide Sidebar" : "Show Sidebar"}
        aria-pressed={sidebar}
        onClick={onToggleSidebar}
        className="rounded p-1 outline-none hover:bg-white/[0.06] focus-visible:ring-1 focus-visible:ring-[#8aa499]"
      >
        <PanelLeft aria-hidden className="size-4" />
      </button>
      <div className="absolute left-1/2 flex w-[min(420px,50%)] -translate-x-1/2 items-center gap-2">
        <ArrowLeft aria-hidden className="size-4 shrink-0" />
        <ArrowRight aria-hidden className="size-4 shrink-0 opacity-40" />
        <span className="flex h-[22px] min-w-0 flex-1 items-center justify-center gap-1.5 rounded-md border border-white/[0.08] bg-[#333333] text-[0.75rem]">
          <Search aria-hidden className="size-3 shrink-0" />
          <span className="truncate">portfolio-macbook</span>
        </span>
      </div>
      <span aria-hidden className="ml-auto flex items-center gap-2.5">
        <Columns2 className="size-4" />
        <PanelBottom className="size-4" />
        <MessageSquare className="size-4" />
        <Settings className="size-4" />
      </span>
    </header>
  )
}

export { TitleBar }

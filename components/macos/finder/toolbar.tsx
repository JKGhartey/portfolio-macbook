import { Menu } from "@base-ui/react/menu"
import {
  ChevronDown,
  ChevronsUpDown,
  Ellipsis,
  GalleryThumbnails,
  Grid2x2,
  LayoutGrid,
  List,
  Share,
  Tag,
} from "lucide-react"

import { BackForward, Capsule } from "@/components/macos/capsule"
import type { FinderState } from "@/components/macos/use-finder"
import { cn } from "@/lib/utils"

import type { Entry } from "./entries"
import { GROUPINGS, type Grouping, type Item, type View } from "./items"
import { TAGS } from "./places"
import { SearchField } from "./search-field"
import { LABEL, RadioRow, ROW, ToolbarMenu } from "./toolbar-menu"

// Tahoe-style toolbar: floats over the content, which scrolls under a soft blurred edge. Share hands out
// `selectedItem` (else the portfolio, `shareUrl` either way); More ▸ Open opens `selectedEntry`
function Toolbar({
  state,
  title,
  selectedItem,
  selectedEntry,
  shareUrl,
  onCopyLink,
  onOpen,
}: {
  state: FinderState
  title: string
  selectedItem: Item | null
  selectedEntry: Entry | null
  shareUrl: string
  onCopyLink: () => void
  onOpen: (entry: Entry) => void
}) {
  const { canBack, canForward, view, grouping, go, step, setView, setGrouping } = state
  return (
    <header data-window-drag className="absolute inset-x-0 top-0 z-10 flex h-[60px] items-center gap-2 px-3">
      <span
        aria-hidden
        className="absolute inset-0 -z-10 bg-linear-to-b from-white via-white/85 to-white/0 backdrop-blur-[6px] [mask-image:linear-gradient(to_bottom,black_55%,transparent)] dark:from-[#262626] dark:via-[#262626]/85 dark:to-[#262626]/0"
      />
      <BackForward canBack={canBack} canForward={canForward} onStep={step} />
      <h2 className="ml-1 min-w-0 truncate text-[1.0625rem] font-bold">{title}</h2>

      <div className="ml-auto flex shrink-0 items-center gap-1.5">
        <Capsule>
          <ToolbarMenu
            label="View"
            icon={{ icons: Grid2x2, list: List, gallery: GalleryThumbnails }[view]}
            trailing={ChevronsUpDown}
          >
            <Menu.RadioGroup value={view} onValueChange={(v: View) => setView(v)}>
              <RadioRow value="icons">as Icons</RadioRow>
              <RadioRow value="list">as List</RadioRow>
              <RadioRow value="gallery">as Gallery</RadioRow>
            </Menu.RadioGroup>
          </ToolbarMenu>
        </Capsule>
        <Capsule>
          <ToolbarMenu label="Group by" icon={LayoutGrid} trailing={ChevronDown}>
            {/* Base UI requires a GroupLabel inside its group */}
            <Menu.RadioGroup value={grouping} onValueChange={(v: Grouping) => setGrouping(v)}>
              <Menu.GroupLabel className={LABEL}>Group By</Menu.GroupLabel>
              {GROUPINGS.map((g) => (
                <RadioRow key={g.id} value={g.id}>
                  {g.label}
                </RadioRow>
              ))}
            </Menu.RadioGroup>
          </ToolbarMenu>
        </Capsule>
        <Capsule>
          <ToolbarMenu label="Share" icon={Share}>
            <Menu.Group>
              <Menu.GroupLabel className={LABEL}>{selectedItem?.name ?? "This Portfolio"}</Menu.GroupLabel>
              <Menu.Item className={ROW} onClick={onCopyLink}>
                Copy Link
              </Menu.Item>
              <Menu.LinkItem
                className={ROW}
                href={`mailto:?subject=${encodeURIComponent(selectedItem?.name ?? "Jerome Ghartey's portfolio")}&body=${encodeURIComponent(shareUrl)}`}
              >
                Email Link
              </Menu.LinkItem>
            </Menu.Group>
          </ToolbarMenu>
          {/* Visitors can't tag files here, so Tags jumps to a tag's projects instead */}
          <ToolbarMenu label="Tags" icon={Tag}>
            {TAGS.map((t) => (
              <Menu.Item key={t.id} className={ROW} onClick={() => go(t.id)}>
                {t.dot ? (
                  <span aria-hidden className={cn("size-2.5 rounded-full", t.dot)} />
                ) : (
                  <span aria-hidden className="size-2.5" />
                )}
                {t.label}
              </Menu.Item>
            ))}
          </ToolbarMenu>
          <ToolbarMenu label="More" icon={Ellipsis}>
            <Menu.Item className={ROW} disabled={!selectedEntry} onClick={() => selectedEntry && onOpen(selectedEntry)}>
              Open
            </Menu.Item>
            <Menu.Item className={ROW} onClick={onCopyLink}>
              Copy Link
            </Menu.Item>
          </ToolbarMenu>
        </Capsule>
        <Capsule>
          <SearchField state={state} />
        </Capsule>
      </div>
    </header>
  )
}

export { Toolbar }

import { Blocks, ChevronDown, ChevronRight, Files, Search } from "lucide-react"

import type { SourceFolder } from "@/lib/source-tree"

import { FileIcon, folderIcon, Icon, SourceControl } from "./file-icons"

// The sidebar: the activity bar's icons, then the repo's files, with Outline and Timeline collapsed at the bottom.
// `first` is the file the app opens on; folders on the way to it start open
function Explorer({
  root,
  first,
  current,
  onOpen,
}: {
  root: SourceFolder
  first: string
  current: string
  onOpen: (path: string) => void
}) {
  return (
    <nav aria-label="Explorer" className="flex w-[220px] shrink-0 flex-col border-r border-black/30 select-none">
      {/* Explorer, Search, Source Control, Extensions, Claude Code, more */}
      <div aria-hidden className="flex h-9 shrink-0 items-center gap-1.5 px-2 text-[#a89984] *:flex *:size-7 *:items-center *:justify-center *:rounded-md">
        <span className="bg-[#3c3836] text-[#e8dcb7]">
          <Files className="size-[18px]" />
        </span>
        <span>
          <Search className="size-[18px]" />
        </span>
        <span>
          <SourceControl />
        </span>
        <span>
          <Blocks className="size-[18px]" />
        </span>
        <span>
          <span className="size-[18px] bg-current [mask:url(/icons/claude-mark.svg)_center/contain_no-repeat]" />
        </span>
        <span>
          <ChevronDown className="size-4" />
        </span>
      </div>
      <p className="flex items-center gap-1 px-1.5 pb-0.5 text-[0.6875rem] font-bold">
        <ChevronDown aria-hidden className="size-3.5" />
        PORTFOLIO-MACBOOK
      </p>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <FolderView folder={root} at="" first={first} current={current} onOpen={onOpen} />
      </div>
      {["OUTLINE", "TIMELINE"].map((section) => (
        <p key={section} className="flex h-[22px] shrink-0 items-center gap-1 border-t border-black/30 px-1.5 text-[0.6875rem] font-bold">
          <ChevronRight aria-hidden className="size-3.5" />
          {section}
        </p>
      ))}
    </nav>
  )
}

// Folders on the way to the first file start open; after that they're the visitor's to toggle (`open` never
// changes, so React leaves the <details> alone). Chevron and icon follow their own <details>, not any open ancestor's
function FolderView({
  folder,
  at,
  first,
  current,
  onOpen,
}: {
  folder: SourceFolder
  at: string // this folder's path, "" or ending in "/"
  first: string
  current: string
  onOpen: (path: string) => void
}) {
  const indent = at.split("/").length - 1
  return (
    <>
      {folder.folders.map((f) => (
        <details key={f.name} open={first.startsWith(`${at}${f.name}/`)}>
          <summary
            style={{ paddingLeft: 8 + indent * 12 }}
            className="flex h-[22px] cursor-default list-none items-center gap-1 pr-2 outline-none hover:bg-[#32302f] focus-visible:ring-1 focus-visible:ring-[#8aa499]"
          >
            <ChevronRight aria-hidden className="size-3.5 shrink-0 text-[#7a7066] transition-transform [details[open]>summary>&]:rotate-90" />
            <Icon name={folderIcon(f.name)} className="[details[open]>summary>&]:hidden" />
            <Icon name={`${folderIcon(f.name)}-open`} className="hidden [details[open]>summary>&]:block" />
            <span className="truncate">{f.name}</span>
          </summary>
          <FolderView folder={f} at={`${at}${f.name}/`} first={first} current={current} onOpen={onOpen} />
        </details>
      ))}
      {folder.files.map((f) => (
        <button
          key={f.path}
          type="button"
          aria-current={f.path === current || undefined}
          onClick={() => onOpen(f.path)}
          style={{ paddingLeft: 8 + indent * 12 + 18 }}
          className="flex h-[22px] w-full items-center gap-1.5 pr-2 text-left outline-none hover:bg-[#32302f] focus-visible:ring-1 focus-visible:ring-[#8aa499] aria-current:bg-[#3c3836]"
        >
          <FileIcon path={f.path} />
          <span className="truncate">{f.path.split("/").pop()}</span>
        </button>
      ))}
    </>
  )
}

export { Explorer }

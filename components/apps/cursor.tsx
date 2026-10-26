"use client"

import * as React from "react"
import Image from "next/image"
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Blocks,
  ChevronDown,
  ChevronRight,
  CircleX,
  Columns2,
  Files,
  MessageSquare,
  PanelBottom,
  PanelLeft,
  Search,
  Settings,
  TriangleAlert,
  X,
} from "lucide-react"

type File = { path: string; text: string }
type Folder = { name: string; folders: Folder[]; files: File[] }

// Opens on the file most worth reading first
const FIRST = "lib/genie.ts"

function tree(files: File[]): Folder {
  const root: Folder = { name: "", folders: [], files: [] }
  for (const file of files) {
    const parts = file.path.split("/")
    let folder = root
    for (const name of parts.slice(0, -1)) {
      let next = folder.folders.find((f) => f.name === name)
      if (!next) {
        next = { name, folders: [], files: [] }
        folder.folders.push(next)
      }
      folder = next
    }
    folder.files.push(file)
  }
  return root
}

const ext = (path: string) => path.split(".").pop() ?? ""
const LANGUAGES: Record<string, string> = { tsx: "TypeScript JSX", ts: "TypeScript", mjs: "JavaScript", css: "CSS", md: "Markdown", json: "JSON" }

// Material Icon Theme's icons (public/icons/files, MIT), mapped the way the theme maps this repo's names. Anything
// unmapped gets the plain folder or file
const FOLDERS: Record<string, string> = {
  app: "app", apps: "app", api: "api", source: "src", components: "components", ios: "ios", macos: "macos",
  settings: "config", ui: "ui", content: "content", notes: "docs", lib: "lib", types: "typescript",
}
const NAMES: Record<string, string> = { "package.json": "nodejs", "tsconfig.json": "tsconfig", "next.config.ts": "next" }
const EXTENSIONS: [RegExp, string][] = [
  [/\.d\.ts$/, "typescript-def"], [/\.test\.mjs$/, "test-js"], [/\.tsx$/, "react_ts"], [/\.ts$/, "typescript"],
  [/\.mjs$/, "javascript"], [/\.css$/, "css"], [/\.md$/, "markdown"], [/\.json$/, "json"],
]

function Icon({ name, className = "" }: { name: string; className?: string }) {
  return <Image src={`/icons/files/${name}.svg`} alt="" width={16} height={16} className={`size-4 shrink-0 ${className}`} />
}

function FileIcon({ path }: { path: string }) {
  const name = path.split("/").pop() ?? ""
  return <Icon name={NAMES[name] ?? EXTENSIONS.find(([test]) => test.test(name))?.[1] ?? "file"} />
}

const folderIcon = (name: string) => (FOLDERS[name] ? `folder-${FOLDERS[name]}` : "folder")

// VS Code's own Source Control glyph (codicon `source-control`, also its `git-branch`; CC BY 4.0, Microsoft)
function SourceControl({ className = "size-[18px]" }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 16 16" fill="currentColor" className={className}>
      <path d="M14.03 5.49Q14.03 4.48 13.28 3.73Q12.53 2.99 11.49 2.99Q10.45 2.99 9.73 3.73Q9.01 4.48 9.01 5.49Q9.01 6.4 9.55 7.07Q10.08 7.73 10.93 7.95Q10.77 8.37 10.4 8.69Q10.03 9.01 9.49 9.01H6.51Q5.65 9.01 5.01 9.49V4.96Q5.87 4.8 6.43 4.11Q6.99 3.41 6.99 2.51Q6.99 1.44 6.27 0.72Q5.55 0 4.51 0Q3.47 0 2.75 0.72Q2.03 1.44 2.03 2.51Q1.97 3.41 2.56 4.11Q3.15 4.8 4 4.96V11.04Q3.15 11.2 2.59 11.89Q2.03 12.59 2.03 13.49Q2.03 14.51 2.75 15.25Q3.47 16 4.51 16Q5.55 16 6.27 15.25Q6.99 14.51 6.99 13.49Q6.99 12.64 6.45 11.95Q5.92 11.25 5.07 11.09Q5.23 10.61 5.6 10.29Q5.97 9.97 6.51 9.97H9.49Q10.4 9.97 11.09 9.41Q11.79 8.85 11.95 7.95Q12.85 7.79 13.41 7.09Q13.97 6.4 13.97 5.49ZM2.99 2.51Q2.99 1.87 3.44 1.44Q3.89 1.01 4.51 1.01Q5.12 1.01 5.57 1.44Q6.03 1.87 6.03 2.51Q6.03 3.15 5.57 3.57Q5.12 4 4.51 4Q3.89 4 3.44 3.57Q2.99 3.15 2.99 2.51ZM6.03 13.49Q6.03 14.13 5.57 14.56Q5.12 14.99 4.51 14.99Q3.89 14.99 3.44 14.56Q2.99 14.13 2.99 13.49Q2.99 12.85 3.44 12.43Q3.89 12 4.51 12Q5.12 12 5.57 12.43Q6.03 12.85 6.03 13.49ZM11.52 6.99Q10.88 6.99 10.43 6.56Q9.97 6.13 10 5.49Q10.03 4.85 10.45 4.43Q10.88 4 11.49 4Q12.11 4 12.56 4.43Q13.01 4.85 13.01 5.49Q13.01 6.13 12.56 6.56Q12.11 6.99 11.52 6.99Z" />
    </svg>
  )
}

// Just enough colour to read TypeScript: comments, strings, keywords, numbers, calls, capitalised names. One line at
// a time, so a template string spanning lines loses its colour after the first. ponytail: swap for Shiki if the
// viewer ever needs real grammar
const TOKEN =
  /(\/\/.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b(import|export|from|const|let|function|return|if|else|for|of|in|type|async|await|new|switch|case|default|true|false|null|undefined|while|break|typeof|as|satisfies)\b|\b(\d+(?:\.\d+)?)\b|([A-Za-z_$][\w$]*(?=\())|\b([A-Z][\w$]*)\b/g
const COLOURS = ["italic text-[#908476]", "text-[#b9bb47]", "text-[#e85841]", "text-[#d3869b]", "text-[#99bf83]", "text-[#8aa499]"]

function Line({ text, code }: { text: string; code: boolean }) {
  if (!code) {
    return <>{text}</>
  }
  const out: React.ReactNode[] = []
  let last = 0
  for (const m of text.matchAll(TOKEN)) {
    out.push(text.slice(last, m.index))
    const kind = m.slice(1).findIndex((group) => group !== undefined)
    out.push(
      <span key={m.index} className={COLOURS[kind]}>
        {m[0]}
      </span>
    )
    last = m.index + m[0].length
  }
  out.push(text.slice(last))
  return <>{out}</>
}

// Folders on the way to the first file start open; after that they're the visitor's to toggle (`open` never
// changes, so React leaves the <details> alone). Chevron and icon follow their own <details>, not any open ancestor's
function FolderView({
  folder,
  at,
  current,
  onOpen,
}: {
  folder: Folder
  at: string // this folder's path, "" or ending in "/"
  current: string
  onOpen: (path: string) => void
}) {
  const indent = at.split("/").length - 1
  return (
    <>
      {folder.folders.map((f) => (
        <details key={f.name} open={FIRST.startsWith(`${at}${f.name}/`)}>
          <summary
            style={{ paddingLeft: 8 + indent * 12 }}
            className="flex h-[22px] cursor-default list-none items-center gap-1 pr-2 outline-none hover:bg-[#32302f] focus-visible:ring-1 focus-visible:ring-[#8aa499]"
          >
            <ChevronRight aria-hidden className="size-3.5 shrink-0 text-[#7a7066] transition-transform [details[open]>summary>&]:rotate-90" />
            <Icon name={folderIcon(f.name)} className="[details[open]>summary>&]:hidden" />
            <Icon name={`${folderIcon(f.name)}-open`} className="hidden [details[open]>summary>&]:block" />
            <span className="truncate">{f.name}</span>
          </summary>
          <FolderView folder={f} at={`${at}${f.name}/`} current={current} onOpen={onOpen} />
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

// The Cursor app: this site's own source (app/api/source), read-only, in an editor's explorer, tabs and code pane.
// `titleBar` draws Cursor's own title bar beside the Mac's traffic lights; iOS has its own
function Cursor({ titleBar }: { titleBar?: boolean }) {
  const [files, setFiles] = React.useState<File[] | "error" | null>(null)
  const [tabs, setTabs] = React.useState([FIRST])
  const [open, setOpen] = React.useState<string | null>(FIRST)
  const [line, setLine] = React.useState(0)
  const [sidebar, setSidebar] = React.useState(true)

  React.useEffect(() => {
    fetch("/api/source")
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then(setFiles, () => setFiles("error"))
  }, [])

  const show = (path: string) => {
    setTabs((t) => (t.includes(path) ? t : [...t, path]))
    setOpen(path)
    setLine(0)
  }
  const close = (path: string) => {
    const i = tabs.indexOf(path)
    const rest = tabs.filter((t) => t !== path)
    setTabs(rest)
    if (path === open) {
      setOpen(rest[Math.min(i, rest.length - 1)] ?? null)
      setLine(0)
    }
  }

  if (!Array.isArray(files)) {
    return (
      <div className="flex h-full items-center justify-center bg-[#282828] text-[0.8125rem] text-[#7a7066]">
        {files === "error" ? "Couldn't load the source." : "Opening…"}
      </div>
    )
  }

  const file = files.find((f) => f.path === open)
  const lines = file?.text.split("\n") ?? []
  const code = file ? /\.(tsx?|mjs)$/.test(file.path) : false

  return (
    <div className="flex h-full flex-col bg-[#282828] text-[0.8125rem] text-[#e8dcb7]">
      {titleBar && (
        <header data-window-drag className="relative flex h-8 shrink-0 items-center gap-2 pr-2 pl-[78px] text-[#a89984] select-none">
          <button
            type="button"
            aria-label={sidebar ? "Hide Sidebar" : "Show Sidebar"}
            aria-pressed={sidebar}
            onClick={() => setSidebar((s) => !s)}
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
      )}
      <div className="flex min-h-0 flex-1">
        {sidebar && (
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
              <FolderView folder={tree(files)} at="" current={open ?? ""} onOpen={show} />
            </div>
            {["OUTLINE", "TIMELINE"].map((section) => (
              <p key={section} className="flex h-[22px] shrink-0 items-center gap-1 border-t border-black/30 px-1.5 text-[0.6875rem] font-bold">
                <ChevronRight aria-hidden className="size-3.5" />
                {section}
              </p>
            ))}
          </nav>
        )}
        <div className="flex min-w-0 flex-1 flex-col">
          <div role="tablist" className="flex h-9 shrink-0 overflow-x-auto [scrollbar-width:none]">
            {tabs.map((path) => (
              <div
                key={path}
                className={`group/tab flex shrink-0 items-center gap-1.5 border-r border-black/30 pr-1.5 pl-3 ${path === open ? "bg-[#3c3836] text-[#e8dcb7]" : "text-[#7a7066]"}`}
              >
                <button role="tab" type="button" aria-selected={path === open} onClick={() => show(path)} className="flex h-full items-center gap-1.5 outline-none">
                  <FileIcon path={path} />
                  {path.split("/").pop()}
                </button>
                <button
                  type="button"
                  aria-label={`Close ${path.split("/").pop()}`}
                  onClick={() => close(path)}
                  className={`rounded p-0.5 outline-none hover:bg-white/[0.08] focus-visible:opacity-100 ${path === open ? "" : "opacity-0 group-hover/tab:opacity-100"}`}
                >
                  <X aria-hidden className="size-3.5" />
                </button>
              </div>
            ))}
          </div>
          {file ? (
            <>
              <div className="flex h-6 shrink-0 items-center gap-1 px-4 text-[#a89984]">
                {file.path.split("/").map((part, i, parts) => (
                  <React.Fragment key={i}>
                    {i > 0 && <ChevronRight aria-hidden className="size-3 shrink-0" />}
                    {i === parts.length - 1 && <FileIcon path={file.path} />}
                    <span className="truncate">{part}</span>
                  </React.Fragment>
                ))}
              </div>
              <pre className="min-h-0 flex-1 overflow-auto pb-2 font-mono text-[0.78rem] leading-[1.55]">
                {lines.map((text, i) => (
                  <div key={i} onClick={() => setLine(i)} className={`flex ${i === line ? "bg-[#302e2e]" : ""}`}>
                    <span aria-hidden className={`w-12 shrink-0 pr-4 text-right select-none ${i === line ? "text-[#e8dcb7]" : "text-[#655d55]"}`}>
                      {i + 1}
                    </span>
                    <code className="relative pr-6 whitespace-pre">
                      {i === line && <span aria-hidden className="absolute inset-y-0 left-0 w-0.5 bg-[#e8dcb7]" />}
                      <Line text={text} code={code} />
                    </code>
                  </div>
                ))}
              </pre>
            </>
          ) : (
            <div className="flex flex-1 items-center justify-center text-[#7a7066]">Open a file from the Explorer</div>
          )}
        </div>
      </div>
      <footer className="flex h-6 shrink-0 items-center gap-3 border-t border-black/30 px-3 text-[0.75rem] text-[#a89984] select-none">
        <span className="flex items-center gap-1">
          <SourceControl className="size-3.5" />
          main
        </span>
        <span className="flex items-center gap-1">
          <CircleX aria-hidden className="size-3.5" />0
          <TriangleAlert aria-hidden className="ml-1 size-3.5" />0
        </span>
        {file && (
          <span className="ml-auto flex items-center gap-3">
            <span>Ln {line + 1}, Col 1</span>
            <span>Spaces: 2</span>
            <span>UTF-8</span>
            <span>LF</span>
            <span>{LANGUAGES[ext(file.path)]}</span>
            <span>Read-only</span>
          </span>
        )}
        <Bell aria-hidden className={`size-3.5 ${file ? "" : "ml-auto"}`} />
      </footer>
    </div>
  )
}

export { Cursor }

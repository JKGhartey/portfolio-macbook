import * as React from "react"
import { ChevronRight, X } from "lucide-react"

import { tokens, type SourceFile, type TokenKind } from "@/lib/source-tree"

import { FileIcon } from "./file-icons"

// Gruvbox Material Dark, like the editor this is modelled on
const COLOURS: Record<TokenKind, string> = {
  comment: "italic text-[#908476]",
  string: "text-[#b9bb47]",
  keyword: "text-[#e85841]",
  number: "text-[#d3869b]",
  call: "text-[#99bf83]",
  name: "text-[#8aa499]",
}

// The editor group: open tabs, the file's breadcrumbs, and its lines (TypeScript coloured), with `line` the active
// one. No `file` (every tab closed) shows the empty editor
function Editor({
  tabs,
  file,
  line,
  onShow,
  onClose,
  onLine,
}: {
  tabs: string[]
  file: SourceFile | undefined
  line: number
  onShow: (path: string) => void
  onClose: (path: string) => void
  onLine: (line: number) => void
}) {
  const code = file ? /\.(tsx?|mjs)$/.test(file.path) : false
  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <div role="tablist" className="flex h-9 shrink-0 overflow-x-auto [scrollbar-width:none]">
        {tabs.map((path) => (
          <div
            key={path}
            className={`group/tab flex shrink-0 items-center gap-1.5 border-r border-black/30 pr-1.5 pl-3 ${path === file?.path ? "bg-[#3c3836] text-[#e8dcb7]" : "text-[#7a7066]"}`}
          >
            <button role="tab" type="button" aria-selected={path === file?.path} onClick={() => onShow(path)} className="flex h-full items-center gap-1.5 outline-none">
              <FileIcon path={path} />
              {path.split("/").pop()}
            </button>
            <button
              type="button"
              aria-label={`Close ${path.split("/").pop()}`}
              onClick={() => onClose(path)}
              className={`rounded p-0.5 outline-none hover:bg-white/[0.08] focus-visible:opacity-100 ${path === file?.path ? "" : "opacity-0 group-hover/tab:opacity-100"}`}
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
            {file.text.split("\n").map((text, i) => (
              <div key={i} onClick={() => onLine(i)} className={`flex ${i === line ? "bg-[#302e2e]" : ""}`}>
                <span aria-hidden className={`w-12 shrink-0 pr-4 text-right select-none ${i === line ? "text-[#e8dcb7]" : "text-[#655d55]"}`}>
                  {i + 1}
                </span>
                <code className="relative pr-6 whitespace-pre">
                  {i === line && <span aria-hidden className="absolute inset-y-0 left-0 w-0.5 bg-[#e8dcb7]" />}
                  {code
                    ? tokens(text).map((run, j) => (
                        <span key={j} className={run.kind ? COLOURS[run.kind] : undefined}>
                          {run.text}
                        </span>
                      ))
                    : text}
                </code>
              </div>
            ))}
          </pre>
        </>
      ) : (
        <div className="flex flex-1 items-center justify-center text-[#7a7066]">Open a file from the Explorer</div>
      )}
    </div>
  )
}

export { Editor }

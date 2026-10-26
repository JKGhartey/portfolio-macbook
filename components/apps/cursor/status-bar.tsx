import { Bell, CircleX, TriangleAlert } from "lucide-react"

import { SourceControl } from "./file-icons"

const LANGUAGES: Record<string, string> = { tsx: "TypeScript JSX", ts: "TypeScript", mjs: "JavaScript", css: "CSS", md: "Markdown", json: "JSON" }

// The status bar: branch and problems on the left; the open file's cursor position, format and language on the right
function StatusBar({ path, line }: { path: string | undefined; line: number }) {
  return (
    <footer className="flex h-6 shrink-0 items-center gap-3 border-t border-black/30 px-3 text-[0.75rem] text-[#a89984] select-none">
      <span className="flex items-center gap-1">
        <SourceControl className="size-3.5" />
        main
      </span>
      <span className="flex items-center gap-1">
        <CircleX aria-hidden className="size-3.5" />0
        <TriangleAlert aria-hidden className="ml-1 size-3.5" />0
      </span>
      {path && (
        <span className="ml-auto flex items-center gap-3">
          <span>Ln {line + 1}, Col 1</span>
          <span>Spaces: 2</span>
          <span>UTF-8</span>
          <span>LF</span>
          <span>{LANGUAGES[path.split(".").pop() ?? ""]}</span>
          <span>Read-only</span>
        </span>
      )}
      <Bell aria-hidden className={`size-3.5 ${path ? "" : "ml-auto"}`} />
    </footer>
  )
}

export { StatusBar }

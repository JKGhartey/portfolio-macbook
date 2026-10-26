"use client"

import * as React from "react"

import { sourceTree, type SourceFile } from "@/lib/source-tree"

import { Editor } from "./editor"
import { Explorer } from "./explorer"
import { StatusBar } from "./status-bar"
import { TitleBar } from "./title-bar"

// Opens on the file most worth reading first
const FIRST = "lib/genie.ts"

// The Cursor app: this site's own source (app/api/source), read-only, in an editor's explorer, tabs and code pane.
// `titleBar` draws Cursor's own title bar beside the Mac's traffic lights; iOS has its own
function Cursor({ titleBar }: { titleBar?: boolean }) {
  const [files, setFiles] = React.useState<SourceFile[] | "error" | null>(null)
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

  return (
    <div className="flex h-full flex-col bg-[#282828] text-[0.8125rem] text-[#e8dcb7]">
      {titleBar && <TitleBar sidebar={sidebar} onToggleSidebar={() => setSidebar((s) => !s)} />}
      <div className="flex min-h-0 flex-1">
        {sidebar && <Explorer root={sourceTree(files)} first={FIRST} current={open ?? ""} onOpen={show} />}
        <Editor tabs={tabs} file={file} line={line} onShow={show} onClose={close} onLine={setLine} />
      </div>
      <StatusBar path={file?.path} line={line} />
    </div>
  )
}

export { Cursor }

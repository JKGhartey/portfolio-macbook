import * as React from "react"
import Image from "next/image"
import { Lock } from "lucide-react"

import type { DocKind } from "@/lib/case-studies"
import { cn } from "@/lib/utils"

// The icon in each case-study window's title, like a macOS document's proxy icon: which kind of file this is
const ICONS: Record<DocKind, string> = {
  readme: "/icons/Document.png",
  team: "/icons/Contact Card.png",
  images: "/icons/Preview.png",
  web: "/icons/Web Link.png",
}

// A case-study file's window: a draggable title bar beside the traffic lights, the file's view underneath.
// Web pages show their address in a capsule, like a browser's. The About, Resume and Contact windows reuse it with
// their app's icon in place of a file kind's, `className` to recolour the chrome and `compact` for a short title bar
// (Terminal's)
function DocWindow({
  kind,
  icon,
  title,
  className,
  compact,
  children,
}: { kind?: DocKind; icon?: string; title: string; className?: string; compact?: boolean; children: React.ReactNode }) {
  return (
    <div className={cn("flex h-full flex-col bg-white dark:bg-[#1e1e1e]", className)}>
      <header
        data-window-drag
        className={`flex shrink-0 items-center gap-2 select-none border-b border-black/[0.07] pr-4 dark:border-white/10 ${compact ? "h-8 pl-[78px]" : "h-[52px] pl-[92px]"}`}
      >
        {kind === "web" ? (
          <span className="mx-auto flex h-8 min-w-0 max-w-[420px] flex-1 items-center justify-center gap-1.5 rounded-full bg-black/[0.05] px-4 text-[0.8125rem] text-neutral-600 dark:bg-white/[0.08] dark:text-neutral-300">
            <Lock aria-hidden className="size-3.5 shrink-0" strokeWidth={2} />
            <span className="truncate">{title}</span>
          </span>
        ) : (
          <h2 className="flex min-w-0 items-center gap-1.5 text-[0.9375rem] font-bold">
            <Image src={icon ?? ICONS[kind ?? "readme"]} alt="" width={18} height={18} className="shrink-0" />
            <span className="truncate">{title}</span>
          </h2>
        )}
      </header>
      <div className="min-h-0 flex-1">{children}</div>
    </div>
  )
}

export { DocWindow }

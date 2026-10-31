"use client"

import * as React from "react"
import Image from "next/image"

import { cn } from "@/lib/utils"
import type { Target } from "@/lib/tour"

// The guided tour's stops, as files on the desktop for anyone who skips the banners
const FILES: { label: string; icon: string; open: Target }[] = [
  { label: "Start Here", icon: "/icons/Document.png", open: "about" },
  // Every case study one double-click away, for anyone who'd rather browse than take the tour
  { label: "Case Studies", icon: "/icons/Folder.png", open: "projects" },
  { label: "Papermap", icon: "/icons/Pages.png", open: "work" },
  { label: "Renmo", icon: "/icons/Pages.png", open: "renmo" },
  { label: "BalliQ", icon: "/icons/Pages.png", open: "balliq" },
  { label: "How I work with AI", icon: "/icons/Notes.png", open: "notes" },
  { label: "Resume.pdf", icon: "/icons/Preview.png", open: "resume" },
]

// Files in the desktop's top-right corner, under every window, like a Mac's. A click selects one; a double-click,
// Enter or a screen reader opens it
function DesktopFiles({ onOpen }: { onOpen: (target: Target) => void }) {
  const [selected, setSelected] = React.useState<Target | null>(null)

  return (
    <ul className="fixed top-[46px] right-4 z-[1] hidden flex-col gap-3 macos:flex">
      {FILES.map((file) => (
        <li key={file.open}>
          <button
            type="button"
            // A click with no pointer behind it (detail 0: Enter, Space, VoiceOver, a screen reader's browse mode)
            // opens the file; a mouse click only selects it
            onClick={(e) => (e.detail === 0 ? onOpen(file.open) : setSelected(file.open))}
            onDoubleClick={() => onOpen(file.open)}
            onBlur={() => setSelected(null)}
            className="group flex w-[84px] flex-col items-center gap-1 outline-none"
          >
            {/* The icon files hold square art at the top: crop to it, as the Dock does */}
            <Image
              src={file.icon}
              alt=""
              width={56}
              height={73}
              className={cn(
                "size-14 rounded-md object-cover object-top drop-shadow-[0_1px_2px_rgb(0_0_0/0.35)]",
                selected === file.open && "bg-black/25"
              )}
            />
            <span
              className={cn(
                "line-clamp-2 rounded px-1 text-center text-[0.75rem] leading-tight font-medium text-white [text-shadow:0_1px_2px_rgb(0_0_0/0.6)] group-focus-visible:ring-2 group-focus-visible:ring-tint",
                selected === file.open && "bg-tint [text-shadow:none]"
              )}
            >
              {file.label}
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}

export { DesktopFiles }

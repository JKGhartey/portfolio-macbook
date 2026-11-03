"use client"

import * as React from "react"
import Image from "next/image"

import { PageThumb } from "@/components/macos/finder/page-thumb"
import { READMES, type Target } from "@/lib/tour"
import { cn } from "@/lib/utils"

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

// Files in the desktop's top-right corner, under every window, like a Mac's. Unlike a Mac, one click opens a file:
// visitors on a website click once, and a click that only selected it read as broken. It stays selected while focused
function DesktopFiles({ onOpen }: { onOpen: (target: Target) => void }) {
  const [selected, setSelected] = React.useState<Target | null>(null)

  return (
    <ul className="fixed top-[46px] right-4 z-[1] hidden flex-col gap-3 macos:flex">
      {FILES.map((file) => (
        <li key={file.open}>
          <button
            type="button"
            // detail 0 is Enter, Space or a screen reader; 1 a click. A double-click's second click (detail 2) is
            // skipped, or Case Studies would open twice
            onClick={(e) => {
              setSelected(file.open)
              if (e.detail <= 1) {
                onOpen(file.open)
              }
            }}
            onBlur={() => setSelected(null)}
            className="group flex w-[84px] flex-col items-center gap-1 outline-none"
          >
            {/* A case study shows its Read Me's first page, as Finder does. The other icon files hold square art at
                the top: crop to it, as the Dock does */}
            <span className={cn("flex size-14 items-center justify-center rounded-md", selected === file.open && "bg-black/25")}>
              {READMES[file.open] ? (
                <PageThumb slug={READMES[file.open]!} height={52} />
              ) : (
                <Image
                  src={file.icon}
                  alt=""
                  width={56}
                  height={73}
                  className="size-14 object-cover object-top drop-shadow-[0_1px_2px_rgb(0_0_0/0.35)]"
                />
              )}
            </span>
            <span
              className={cn(
                "line-clamp-2 rounded px-1 text-center text-[0.75rem] leading-tight font-medium text-white [text-shadow:0_1px_2px_rgb(0_0_0/0.6)] group-focus-visible:ring-2 group-focus-visible:ring-tint",
                selected === file.open && "bg-selection [text-shadow:none]"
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

"use client"

import * as React from "react"
import Image from "next/image"

import { useBadge } from "@/components/apps/use-badge"
import { CalendarTile } from "@/components/macos/dock/calendar-tile"
import type { App } from "@/lib/apps"
import { cn } from "@/lib/utils"

// Only these open, as on the Mac; every other icon just answers the press (my call)
const OPENS = new Set(["projects", "settings", "about", "contacts", "resume", "contact", "notes", "terminal", "cursor", "assistant", "calendar", "links", "preview"])

// iOS names for the Mac's apps. Projects keeps its name (it holds the case studies, and "Files" hid them) though
// it looks and behaves like iOS Files
const iosTitle = (app: App) => ({ settings: "Settings" })[app.id] ?? app.title

// A home-screen icon. The art is the Mac's (DESIGN.md §10); Files gets a white tile behind the folder, like iOS
function AppIcon({
  app,
  size,
  label = true,
  onOpen,
}: {
  app: App
  size: number
  label?: boolean
  onOpen: (id: string, rect: DOMRect) => void
}) {
  const badge = useBadge(app)
  return (
    <button
      type="button"
      data-ios-icon={app.id}
      onClick={(event) => onOpen(app.id, event.currentTarget.firstElementChild!.getBoundingClientRect())}
      className="group flex min-w-0 flex-col items-center gap-1 outline-none"
    >
      <span
        style={{ width: size, height: size }}
        className="relative block shrink-0 rounded-[22.37%] transition-[scale,filter] duration-150 group-focus-visible:ring-2 group-focus-visible:ring-white group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-transparent group-active:scale-[0.92] group-active:brightness-75"
      >
        {app.id === "projects" ? (
          <span className="absolute inset-0 flex items-center justify-center rounded-[22.37%] bg-white">
            <span className="relative size-[72%]">
              <Image src="/icons/Folder.png" alt="" fill sizes={`${size}px`} draggable={false} className="object-cover object-top" />
            </span>
          </span>
        ) : app.id === "calendar" ? (
          // Today's date, as the Mac's Dock draws it, not the static icon art
          <CalendarTile className="absolute inset-0 size-full" />
        ) : app.image ? (
          // Figma exports with blank space under the art: show only the top square
          <Image src={app.image} alt="" fill sizes={`${size}px`} draggable={false} className="object-cover object-top" />
        ) : (
          <span className={cn("absolute inset-0 flex items-center justify-center rounded-[22.37%] bg-linear-to-b text-white", app.gradient)}>
            <app.icon aria-hidden className="size-1/2" />
          </span>
        )}
        {badge && (
          <span
            aria-hidden
            className="absolute -top-1.5 -right-1.5 flex size-6 items-center justify-center rounded-full bg-[#ff3b30] text-[0.875rem] font-medium text-white"
          >
            {badge}
          </span>
        )}
      </span>
      {/* The button's name comes from its text, not aria-label: Calendar's visible date would otherwise have to be
          repeated in the label. Dock icons keep the name for screen readers only */}
      <span
        className={
          label
            ? "max-w-full truncate px-0.5 text-[0.75rem] leading-tight font-medium tracking-[0.01em] text-white [text-shadow:0_1px_3px_rgb(0_0_0/0.45)]"
            : "sr-only"
        }
      >
        {iosTitle(app)}
      </span>
      {badge && <span className="sr-only">, {badge} new</span>}
    </button>
  )
}

export { AppIcon, iosTitle, OPENS }

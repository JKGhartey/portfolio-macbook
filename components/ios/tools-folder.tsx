"use client"

import * as React from "react"
import Image from "next/image"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { AppIcon } from "@/components/ios/app-icon"
import { TOOLS } from "@/lib/apps"
import { spring } from "@/lib/springs"

// The tools I use, as an iOS home-screen folder: the phone's answer to the Mac's Finder ▸ Applications. Cursor stays
// out (the phone leaves it off), and the tools themselves don't open: they only answer the press, like iOS icons here
const FOLDER = TOOLS.filter((app) => app.tool)
const pressOnly = () => {}

// The folder on the home screen: a frosted tile holding the first nine icons in a 3×3 grid, like iOS
function ToolsFolderIcon({ size, onOpen }: { size: number; onOpen: () => void }) {
  return (
    <button
      type="button"
      data-ios-icon="folder:tools"
      aria-label={`Tools, folder, ${FOLDER.length} apps`}
      onClick={onOpen}
      className="group flex min-w-0 flex-col items-center gap-1 outline-none"
    >
      <span
        style={{ width: size, height: size }}
        className="material-dock grid shrink-0 grid-cols-3 content-center gap-[6%] rounded-[22.37%] p-[14%] transition-[scale,filter] duration-150 group-focus-visible:ring-2 group-focus-visible:ring-white group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-transparent group-active:scale-[0.92] group-active:brightness-75"
      >
        {FOLDER.slice(0, 9).map((app) => (
          <span key={app.id} className="relative aspect-square overflow-hidden rounded-[22.37%]">
            <Image src={app.image!} alt="" fill sizes={`${Math.round(size / 4)}px`} draggable={false} className="object-cover object-top" />
          </span>
        ))}
      </span>
      <span className="max-w-full truncate px-0.5 text-[0.75rem] leading-tight font-medium tracking-[0.01em] text-white [text-shadow:0_1px_3px_rgb(0_0_0/0.45)]">
        Tools
      </span>
    </button>
  )
}

// The open folder: its name above a frosted panel of every tool, over a heavy blur. Tap outside or Esc closes it,
// and focus goes back to the folder
function ToolsFolder({ open, ipad, onClose }: { open: boolean; ipad: boolean; onClose: () => void }) {
  const reduceMotion = useReducedMotion()
  const panelRef = React.useRef<HTMLDivElement>(null)

  React.useEffect(() => {
    if (!open) {
      return
    }
    panelRef.current?.querySelector("button")?.focus({ preventScroll: true })
    const onKeyDown = (event: KeyboardEvent) => event.key === "Escape" && onClose()
    window.addEventListener("keydown", onKeyDown)
    return () => {
      window.removeEventListener("keydown", onKeyDown)
      document.querySelector<HTMLElement>('[data-ios-icon="folder:tools"]')?.focus({ preventScroll: true })
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal
          aria-label="Tools"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={reduceMotion ? { duration: 0.15 } : spring.snappy}
          onClick={(event) => event.target === event.currentTarget && onClose()}
          className="fixed inset-0 z-40 flex touch-none flex-col items-center justify-center gap-5 bg-black/25 px-6 text-white backdrop-blur-2xl backdrop-saturate-150 select-none"
        >
          <h2 className="text-[1.75rem] font-bold [text-shadow:0_1px_3px_rgb(0_0_0/0.3)]">Tools</h2>
          <motion.div
            ref={panelRef}
            initial={reduceMotion ? {} : { scale: 0.6 }}
            animate={{ scale: 1 }}
            exit={reduceMotion ? {} : { scale: 0.6 }}
            transition={spring.snappy}
            className="material-dock grid w-full max-w-[340px] grid-cols-3 gap-x-3 gap-y-5 rounded-[38px] p-6 sm:max-w-[420px] sm:grid-cols-4"
          >
            {FOLDER.map((app) => (
              <AppIcon key={app.id} app={app} size={ipad ? 68 : 60} onOpen={pressOnly} />
            ))}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export { ToolsFolder, ToolsFolderIcon }

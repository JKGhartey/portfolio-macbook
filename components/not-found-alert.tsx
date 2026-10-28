"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { motion, useReducedMotion } from "motion/react"

import { spring } from "@/lib/springs"

// "/caf%C3%A9" reads as "/café"; a malformed escape like "/%E0" would throw, so it stays as typed
function readable(path: string) {
  try {
    return decodeURI(path)
  } catch {
    return path
  }
}

// The 404: a Finder-style "can't be found" alert, one button back to the desktop (or home screen on phones)
function NotFoundAlert() {
  const reduceMotion = useReducedMotion()
  const pathname = usePathname()

  return (
    <motion.div
      role="alertdialog"
      aria-labelledby="not-found-title"
      aria-describedby="not-found-body"
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={reduceMotion ? { duration: 0.15 } : spring.momentum}
      className="material-popover w-[272px] rounded-[22px] px-[18px] pt-[22px] pb-4 text-center text-foreground"
    >
      <span className="relative mx-auto mb-3 block size-16">
        {/* Folder.png is a 144×188 Dock export, the icon in its top square */}
        <Image src="/icons/Folder.png" alt="" fill sizes="64px" className="object-cover object-top opacity-55 grayscale-[.4]" />
        <span
          aria-hidden
          className="absolute -right-1 -bottom-0.5 size-6 rounded-full bg-[#FEBC2E] text-[15px] leading-6 font-bold text-[#3b2a00] shadow-[0_1px_3px_rgb(0_0_0/0.25)]"
        >
          ?
        </span>
      </span>
      <h1 id="not-found-title" className="mb-1.5 text-[0.9375rem] font-bold tracking-[-0.01em]">
        This page can’t be found
      </h1>
      <p id="not-found-body" className="mb-4 text-[0.75rem] leading-[1.4] font-medium text-black/60 dark:text-white/60">
        Nothing lives at{" "}
        <code className="rounded-[5px] bg-black/7 px-[5px] py-px font-mono text-[0.6875rem] break-all dark:bg-white/10">
          {readable(pathname)}
        </code>
        . It may have moved, or the link has a typo.
      </p>
      {/* Focused on load, so Return takes you back */}
      <Link
        href="/"
        autoFocus
        className="block rounded-[14px] bg-primary py-2.5 text-[0.9375rem] font-semibold text-white outline-none macos:rounded-full macos:py-1.5 macos:text-[0.8125rem] macos:ring-3 macos:ring-primary/30"
      >
        <span className="macos:hidden">Back to Home Screen</span>
        <span className="hidden macos:inline">Back to Desktop</span>
      </Link>
      <p className="mt-2 hidden text-[0.6875rem] opacity-50 macos:block">or press Return</p>
    </motion.div>
  )
}

export { NotFoundAlert }

import type { Metadata } from "next"

import { NotFoundAlert } from "@/components/not-found-alert"

export const metadata: Metadata = { title: "Page not found" }

export default function NotFound() {
  return (
    // The wallpaper, dimmed: no menu bar or Dock, so it doesn't pass for the real desktop
    <main className="wallpaper grid min-h-svh place-items-center px-4 shadow-[inset_0_0_0_100vmax_rgb(0_0_0/0.18)] dark:shadow-[inset_0_0_0_100vmax_rgb(0_0_0/0.3)]">
      <NotFoundAlert />
    </main>
  )
}

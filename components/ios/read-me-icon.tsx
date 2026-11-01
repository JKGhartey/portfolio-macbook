"use client"

import { PageThumb } from "@/components/macos/finder/page-thumb"

// A case study's Read Me on the home screen, as the Mac keeps them on its desktop: its first page on a light tile,
// opening Files on it
function ReadMeIcon({
  slug,
  label,
  size,
  onOpen,
}: {
  slug: string
  label: string
  size: number
  onOpen: (slug: string, rect: DOMRect) => void
}) {
  return (
    <button
      type="button"
      data-ios-icon={`readme:${slug}`}
      onClick={(event) => onOpen(slug, event.currentTarget.firstElementChild!.getBoundingClientRect())}
      className="group flex min-w-0 flex-col items-center gap-1 outline-none"
    >
      <span
        style={{ width: size, height: size }}
        className="flex shrink-0 items-center justify-center rounded-[22.37%] bg-neutral-200 transition-[scale,filter] duration-150 group-focus-visible:ring-2 group-focus-visible:ring-white group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-transparent group-active:scale-[0.92] group-active:brightness-75"
      >
        <PageThumb slug={slug} height={Math.round(size * 0.8)} />
      </span>
      <span className="max-w-full truncate px-0.5 text-[0.75rem] leading-tight font-medium tracking-[0.01em] text-white [text-shadow:0_1px_3px_rgb(0_0_0/0.45)]">
        {label}
        {/* Named from its text, not aria-label: the page preview's text counts as visible, so a label wouldn't match */}
        <span className="sr-only"> Read Me</span>
      </span>
    </button>
  )
}

export { ReadMeIcon }

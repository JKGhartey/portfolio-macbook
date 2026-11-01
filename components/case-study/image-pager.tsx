"use client"

import * as React from "react"
import Image from "next/image"

import type { CaseStudy, SideProject } from "@/lib/case-studies"
import { cn } from "@/lib/utils"

// A folder's screenshots on iPhone, as in Photos: each one fills the width and a swipe pages to the next (native
// scroll snapping), with a filmstrip along the bottom where the current shot shows wider. The Mac and iPad keep
// ImageViewer's sidebar, which a phone's width can't spare
function ImagePager({
  study,
  index,
  onIndex,
}: {
  study: CaseStudy | SideProject
  index: number
  onIndex: (index: number) => void
}) {
  const shots = study.screenshots ?? []
  const pagerRef = React.useRef<HTMLDivElement>(null)
  const stripRef = React.useRef<HTMLUListElement>(null)

  // Follows `index` when it changes from outside the swipe (a filmstrip tap, or opening on a given shot). A swipe has
  // already landed there, so this is a no-op for it. Instant, like tapping Photos' filmstrip
  React.useEffect(() => {
    const pager = pagerRef.current
    if (pager && Math.round(pager.scrollLeft / pager.clientWidth) !== index) {
      pager.scrollTo({ left: index * pager.clientWidth, behavior: "instant" })
    }
    stripRef.current?.children[index]?.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" })
  }, [index])

  return (
    // Clear of the home indicator, so the filmstrip isn't under the swipe bar
    <div className="flex h-full flex-col bg-white pb-[34px] dark:bg-black">
      <div
        ref={pagerRef}
        aria-label="Screenshots"
        onScroll={(event) => {
          const { scrollLeft, clientWidth } = event.currentTarget
          const page = Math.round(scrollLeft / clientWidth)
          if (page !== index && shots[page]) {
            onIndex(page)
          }
        }}
        className="flex min-h-0 flex-1 snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none]"
      >
        {shots.map((s, i) => (
          <div key={s.src} className="relative h-full w-full shrink-0 snap-center snap-always" aria-hidden={i !== index}>
            <Image
              src={s.src}
              alt={`${study.name}: ${s.file}`}
              fill
              sizes="100vw"
              loading={Math.abs(i - index) <= 1 ? "eager" : "lazy"}
              draggable={false}
              className="object-contain select-none"
            />
          </div>
        ))}
      </div>
      <ul
        ref={stripRef}
        aria-label="Screenshot thumbnails"
        // Side padding lets the first and last thumbnails centre too
        className="flex h-14 shrink-0 items-center gap-0.5 overflow-x-auto px-[50%] [scrollbar-width:none]"
      >
        {shots.map((s, i) => (
          <li key={s.src} className="shrink-0">
            <button
              type="button"
              aria-label={s.file}
              aria-current={i === index ? "true" : undefined}
              onClick={() => onIndex(i)}
              className={cn(
                "relative block h-9 overflow-hidden outline-none transition-[width,margin] duration-200 focus-visible:ring-2 focus-visible:ring-tint",
                i === index ? "mx-1.5 w-12" : "w-6"
              )}
            >
              <Image src={s.src} alt="" fill sizes="48px" className="object-cover object-top" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}

export { ImagePager }

"use client"

import * as React from "react"
import Image from "next/image"

import { stepImage, type CaseStudy, type SideProject } from "@/lib/case-studies"
import { cn } from "@/lib/utils"

// A folder's screenshots in one viewer: thumbnails down the side, the current one large. Arrow keys step through
// them while this is the front window (`active`), stopping at either end
function ImageViewer({
  study,
  index,
  onIndex,
  active,
}: {
  study: CaseStudy | SideProject
  index: number
  onIndex: (index: number) => void
  active: boolean
}) {
  const shots = study.screenshots ?? []
  const shot = shots[index] ?? shots[0]

  React.useEffect(() => {
    if (!active) {
      return
    }
    function onKeyDown(event: KeyboardEvent) {
      const delta = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[event.key] as -1 | 1 | undefined
      if (!delta || event.metaKey || event.altKey || event.ctrlKey) {
        return
      }
      event.preventDefault()
      onIndex(stepImage(index, delta, shots.length))
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [active, index, onIndex, shots.length])

  return (
    <div className="flex h-full">
      <ul aria-label="Screenshots" className="material-sidebar w-[96px] shrink-0 space-y-2.5 overflow-y-auto p-2.5">
        {shots.map((s, i) => (
          <li key={s.src}>
            <button
              type="button"
              aria-label={s.file}
              aria-current={i === index ? "true" : undefined}
              onClick={() => onIndex(i)}
              className={cn(
                "relative block aspect-[4/3] w-full overflow-hidden rounded-md outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
                i === index ? "ring-[2.5px] ring-tint" : "shadow-[0_0_0_0.5px_rgb(0_0_0/0.15)]"
              )}
            >
              <Image src={s.src} alt="" fill sizes="80px" className="object-cover object-top" />
            </button>
          </li>
        ))}
      </ul>
      <div className="relative min-w-0 flex-1 bg-neutral-200 dark:bg-neutral-900">
        <Image
          key={shot.src}
          src={shot.src}
          alt={`${study.name}: ${shot.file}`}
          fill
          sizes="(min-width: 1024px) 800px, 100vw"
          className="object-contain p-4"
        />
      </div>
    </div>
  )
}

export { ImageViewer }

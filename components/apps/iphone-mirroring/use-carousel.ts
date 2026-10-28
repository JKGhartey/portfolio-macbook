import * as React from "react"

import { stepImage } from "@/lib/case-studies"

// A scroll-snap strip's current slide. It's read back from the scroll position, so trackpad swipes count as well as
// the arrows and dots, which scroll the strip to a slide
function useCarousel(count: number) {
  const ref = React.useRef<HTMLUListElement>(null)
  const [index, setIndex] = React.useState(0)

  const onScroll = () => {
    const el = ref.current!
    setIndex(Math.round(el.scrollLeft / el.clientWidth))
  }
  const go = (i: number) => {
    const el = ref.current!
    const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches
    el.scrollTo({ left: i * el.clientWidth, behavior: smooth ? "smooth" : "auto" })
  }
  const step = (delta: 1 | -1) => go(stepImage(index, delta, count))

  return { ref, index, onScroll, go, step }
}

export { useCarousel }

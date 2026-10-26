import * as React from "react"

// Finder's "All Tags…" glyph (not in Lucide): two heavily overlapping rings, the left one in front.
// The back ring is masked out wherever the front ring covers it, so only its right-hand arc shows
function AllTagsIcon({ className, strokeWidth = 1.75 }: { className?: string; strokeWidth?: number }) {
  const maskId = React.useId()
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth}>
      <mask id={maskId}>
        <rect width="24" height="24" fill="white" />
        <circle cx="9.5" cy="12" r={6.5 + strokeWidth / 2 + 0.75} fill="black" stroke="none" />
      </mask>
      <circle cx="14.5" cy="12" r="6.5" mask={`url(#${maskId})`} />
      <circle cx="9.5" cy="12" r="6.5" />
    </svg>
  )
}

export { AllTagsIcon }

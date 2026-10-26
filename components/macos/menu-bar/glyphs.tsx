import type * as React from "react"

// macOS Control Center's glyph: two toggles, one with a pill knob, one with a knob filling the track (an original
// drawing, not the SF Symbol)
function ControlCenterGlyph(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 13.4 13.4"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.2}
      {...props}
    >
      <rect x="0.6" y="0.85" width="12.2" height="4.55" rx="2.275" />
      <rect
        x="2.25"
        y="1.75"
        width="4.5"
        height="2.75"
        rx="1.375"
        fill="currentColor"
        stroke="none"
      />
      <rect x="0.6" y="8.1" width="12.2" height="4.55" rx="2.275" />
      <rect
        y="7.5"
        width="7"
        height="5.75"
        rx="2.875"
        fill="currentColor"
        stroke="none"
      />
    </svg>
  )
}

// Siri's menu bar glyph: a ring with a wave that rises on the left and settles low on the right (an original
// drawing, not the SF Symbol)
function SiriGlyph(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 13 13"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      {...props}
    >
      <circle cx="6.5" cy="6.4" r="5.75" />
      <path d="M.8 6.7c1.6-.9 3.2-1 4.6-.4s2.6 1.5 4 1.5 2.1 0 2.7 0" />
    </svg>
  )
}

export { ControlCenterGlyph, SiriGlyph }

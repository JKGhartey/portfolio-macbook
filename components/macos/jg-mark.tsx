import * as React from "react"

// The owner's mark: a lowercase j and g drawn as one single-colour monogram, in place of Apple's logo
function JgMark(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
    >
      <circle cx="7" cy="3.6" r="0.5" fill="currentColor" />
      <path d="M7 8.5v9a3.5 3.5 0 0 1-3.5 3.5" />
      <circle cx="15.5" cy="12.5" r="4" />
      <path d="M19.5 8.5v9a3.5 3.5 0 0 1-3.5 3.5h-2" />
    </svg>
  )
}

export { JgMark }

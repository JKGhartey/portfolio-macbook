import type * as React from "react"

// The scope glyphs, drawn after Tahoe's: crossed-stick A, tabbed folder, stacked layers, two pages
function Glyph({ d, ...props }: React.SVGProps<SVGSVGElement> & { d: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d={d} />
    </svg>
  )
}

const AppsGlyph = (props: React.SVGProps<SVGSVGElement>) => (
  <Glyph
    d="M12.9 6.5 7.5 15.5M6.7 18.6l-.8 1M11.2 6.5l1 1.7M14.4 11l3.9 7.8M4.75 15.9h8.5M17 15.9h2.5"
    {...props}
    strokeWidth={2}
  />
)
const FolderGlyph = (props: React.SVGProps<SVGSVGElement>) => (
  <Glyph
    d="M4 17.2V7.8A1.8 1.8 0 0 1 5.8 6h2.3a1.4 1.4 0 0 1 1 .45l1.1 1.1a.7.7 0 0 0 .5.2h7.5A1.8 1.8 0 0 1 20 9.55v7.65a1.8 1.8 0 0 1-1.8 1.8H5.8A1.8 1.8 0 0 1 4 17.2ZM6 9.9h12"
    {...props}
  />
)
const LayersGlyph = (props: React.SVGProps<SVGSVGElement>) => (
  <Glyph
    d="M11.1 3.6a1.8 1.8 0 0 1 1.8 0l6.3 3.6a.9.9 0 0 1 0 1.6l-6.3 3.6a1.8 1.8 0 0 1-1.8 0L4.8 8.8a.9.9 0 0 1 0-1.6ZM7.2 11.6l-2.4 1.4a.9.9 0 0 0 0 1.6l6.3 3.6a1.8 1.8 0 0 0 1.8 0l6.3-3.6a.9.9 0 0 0 0-1.6l-2.4-1.4"
    {...props}
  />
)
const PagesGlyph = (props: React.SVGProps<SVGSVGElement>) => (
  <Glyph
    d="M9 7V4.5A1.5 1.5 0 0 1 10.5 3H15l4 4v9.5a1.5 1.5 0 0 1-1.5 1.5H15M15 3v4h4M5 8.5A1.5 1.5 0 0 1 6.5 7H11l4 4v8.5a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 5 19.5ZM11 7v4h4"
    {...props}
  />
)

export { AppsGlyph, FolderGlyph, LayersGlyph, PagesGlyph }

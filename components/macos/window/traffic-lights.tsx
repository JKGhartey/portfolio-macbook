import * as React from "react"

const LIGHT =
  "flex size-3 items-center justify-center rounded-full shadow-[inset_0_0_0_0.5px_rgb(0_0_0/0.2)] outline-none focus-visible:ring-2 focus-visible:ring-primary/60"

// Unfocused windows grey their lights out until you hover them, like macOS. Full class names, so Tailwind sees them
const GREY = "bg-black/15 dark:bg-white/20"
const LIGHT_COLORS = {
  close: [
    "bg-[#FF5F57]",
    `${GREY} group-hover/lights:bg-[#FF5F57] dark:group-hover/lights:bg-[#FF5F57]`,
  ],
  minimize: [
    "bg-[#FEBC2E]",
    `${GREY} group-hover/lights:bg-[#FEBC2E] dark:group-hover/lights:bg-[#FEBC2E]`,
  ],
  zoom: [
    "bg-[#28C840]",
    `${GREY} group-hover/lights:bg-[#28C840] dark:group-hover/lights:bg-[#28C840]`,
  ],
}
const color = (focused: boolean, light: keyof typeof LIGHT_COLORS) =>
  LIGHT_COLORS[light][focused ? 0 : 1]

// `compact` is for apps with a short title bar (Terminal), which pull the lights up into it
function TrafficLights({
  focused,
  compact,
  fullScreen,
  onZoom,
  onClose,
  onMinimize,
}: {
  focused: boolean
  compact?: boolean
  fullScreen: boolean
  onZoom: (event: React.MouseEvent) => void
  onClose: () => void
  onMinimize: (event: React.MouseEvent) => void
}) {
  // Glyphs appear when hovering the group, like macOS. Trade-off: 12px apart, not macOS's 8px, so each light's centre
  // sits 24px from the next and they pass WCAG 2.5.8's target spacing. Title bars start at 78px (compact) / 92px
  return (
    <div className={`group/lights absolute z-20 flex gap-3 ${compact ? "top-2.5 left-2.5" : "top-5 left-5"}`}>
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className={`${LIGHT} ${color(focused, "close")}`}
      >
        <Glyph
          d="M3 3l6 6M9 3l-6 6"
          className="fill-none stroke-[#4D0000] stroke-[1.4]"
        />
      </button>
      <button
        type="button"
        aria-label="Minimize"
        onClick={onMinimize}
        // macOS can't minimize a full-screen window
        disabled={fullScreen}
        className={`${LIGHT} ${fullScreen ? GREY : color(focused, "minimize")}`}
      >
        <Glyph
          d="M2.5 6h7"
          className="fill-none stroke-[#985700] stroke-[1.4]"
        />
      </button>
      <button
        type="button"
        aria-label={fullScreen ? "Exit Full Screen" : "Enter Full Screen"}
        aria-keyshortcuts="Control+Meta+F"
        title="Option-click to zoom"
        onClick={onZoom}
        className={`${LIGHT} ${color(focused, "zoom")}`}
      >
        {/* Two filled triangles: pointing out to opposite corners to enter full screen, back in to exit, like macOS */}
        <Glyph
          d={fullScreen ? "M5.5 5.5h-3.5l3.5-3.5zM6.5 6.5h3.5l-3.5 3.5z" : "M3.5 3.5h4l-4 4zM8.5 8.5h-4l4-4z"}
          className="fill-[#006500]"
        />
      </button>
    </div>
  )
}

function Glyph({ d, className }: { d: string; className: string }) {
  return (
    <svg
      viewBox="0 0 12 12"
      aria-hidden
      className="size-2 opacity-0 group-hover/lights:opacity-100"
    >
      <path d={d} className={className} strokeLinecap="round" />
    </svg>
  )
}

export { TrafficLights }

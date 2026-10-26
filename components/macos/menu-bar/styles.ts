// macOS menu look, shared with the Finder toolbar menus and the Dock's Reset Dock menu
const POPUP =
  "material-popover min-w-[200px] origin-(--transform-origin) rounded-[10px] p-1 text-[0.8125rem] text-foreground outline-none transition-[opacity,scale] duration-150 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:data-starting-style:scale-100"
const ROW =
  "flex h-6 cursor-default items-center gap-1.5 rounded-[5px] px-2 outline-none select-none data-disabled:opacity-40 data-highlighted:bg-selection data-highlighted:text-white data-popup-open:bg-black/5 dark:data-popup-open:bg-white/10"
const SEPARATOR = "mx-2 my-1 h-px bg-black/10 dark:bg-white/15"
// Status-area glyphs (battery, Siri, Control Center) get the same pill while their panel is open
const GLYPH =
  "-mx-1.5 flex h-6 items-center rounded-[5px] px-1.5 outline-none data-popup-open:bg-white/25 focus-visible:bg-white/25"
// Menu titles in the bar: the open one gets macOS's translucent pill
const TITLE =
  "flex h-6 items-center rounded-[5px] px-2.5 outline-none select-none data-popup-open:bg-white/25 focus-visible:bg-white/25"

export { GLYPH, POPUP, ROW, SEPARATOR, TITLE }

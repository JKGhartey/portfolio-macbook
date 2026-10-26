import * as React from "react"
import { ChevronsUpDown } from "lucide-react"

import { cn } from "@/lib/utils"

// A macOS pop-up button. It's a native <select>, so it takes the same props and the open list is the browser's own
// (keyboard and screen readers included). The browser's arrow is hidden, since it can't be padded, and macOS's
// up/down chevron is drawn in its place
function Select({ className, children, ...props }: React.ComponentProps<"select">) {
  return (
    <span className="relative flex min-w-0">
      <select
        {...props}
        className={cn(
          "h-6 max-w-[260px] min-w-0 appearance-none truncate rounded-md bg-white pr-7 pl-2.5 shadow-[0_0_0_0.5px_rgb(0_0_0/0.15),0_1px_2px_rgb(0_0_0/0.1)] outline-none focus-visible:ring-2 focus-visible:ring-primary/60 disabled:opacity-50 dark:bg-white/[0.12] dark:[color-scheme:dark]",
          className
        )}
      >
        {children}
      </select>
      <ChevronsUpDown
        aria-hidden
        className="pointer-events-none absolute top-1/2 right-2 size-3.5 -translate-y-1/2 text-neutral-500 dark:text-neutral-400"
        strokeWidth={2}
      />
    </span>
  )
}

export { Select }

import * as React from "react"
import { Menu } from "@base-ui/react/menu"
import { Check, type LucideIcon } from "lucide-react"

import { CAPSULE_BUTTON } from "@/components/macos/capsule"
import { cn } from "@/lib/utils"

// macOS menu look: frosted popover, 24px rows, blue highlight, opening from the button that triggered it
const ROW =
  "flex h-6 cursor-default items-center gap-2 rounded-[5px] px-2 outline-none select-none data-[disabled]:opacity-40 data-[highlighted]:bg-selection data-[highlighted]:text-white"
const LABEL = "px-2 pt-1 pb-0.5 text-[0.6875rem] font-semibold text-neutral-500 dark:text-neutral-400"

function ToolbarMenu({
  label,
  icon: Icon,
  trailing: Trailing,
  children,
}: {
  label: string
  icon: LucideIcon
  trailing?: LucideIcon
  children: React.ReactNode
}) {
  return (
    <Menu.Root>
      <Menu.Trigger aria-label={label} className={CAPSULE_BUTTON}>
        <Icon className="size-[17px]" strokeWidth={1.75} />
        {Trailing && <Trailing className="size-3" strokeWidth={2} />}
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Positioner side="bottom" align="end" sideOffset={6} className="z-50 outline-none">
          <Menu.Popup className="material-popover min-w-[168px] origin-[var(--transform-origin)] rounded-[10px] p-1 text-[0.8125rem] text-foreground outline-none transition-[opacity,scale] duration-150 data-[ending-style]:opacity-0 data-[starting-style]:scale-95 data-[starting-style]:opacity-0">
            {children}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}

function RadioRow({ value, children }: { value: string; children: React.ReactNode }) {
  return (
    <Menu.RadioItem value={value} closeOnClick className={cn(ROW, "relative pl-6")}>
      <Menu.RadioItemIndicator className="absolute left-1.5 flex">
        <Check className="size-3.5" strokeWidth={2.5} />
      </Menu.RadioItemIndicator>
      {children}
    </Menu.RadioItem>
  )
}

export { LABEL, RadioRow, ROW, ToolbarMenu }

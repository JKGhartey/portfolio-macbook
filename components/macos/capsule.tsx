import * as React from "react"
import { ChevronLeft, ChevronRight, type LucideIcon } from "lucide-react"

// Tahoe toolbar capsule: a frosted pill that groups toolbar buttons
function Capsule({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-9 items-center rounded-full bg-white/80 px-0.5 shadow-[0_0_0_0.5px_rgb(0_0_0/0.12),0_1px_3px_rgb(0_0_0/0.08)] backdrop-blur-xl dark:bg-white/[0.08] dark:shadow-[inset_0_0_0_0.5px_rgb(255_255_255/0.14)]">
      {children}
    </div>
  )
}

const CAPSULE_BUTTON =
  "flex h-8 items-center justify-center gap-0.5 rounded-full px-2 text-neutral-700 outline-none hover:bg-black/[0.05] focus-visible:ring-2 focus-visible:ring-primary/60 disabled:opacity-35 disabled:hover:bg-transparent data-[popup-open]:bg-black/[0.07] dark:text-neutral-200 dark:hover:bg-white/10 dark:data-[popup-open]:bg-white/[0.12]"

function CapsuleButton({
  icon: Icon,
  label,
  disabled,
  onClick,
}: {
  icon: LucideIcon
  label: string
  disabled?: boolean
  onClick?: () => void
}) {
  return (
    <button type="button" aria-label={label} disabled={disabled} onClick={onClick} className={CAPSULE_BUTTON}>
      <Icon className="size-[17px]" strokeWidth={1.75} />
    </button>
  )
}

// The ‹ | › pair that leads every Tahoe window with history (Finder, System Settings)
function BackForward({
  canBack,
  canForward,
  onStep,
}: {
  canBack: boolean
  canForward: boolean
  onStep: (by: -1 | 1) => void
}) {
  return (
    <Capsule>
      <CapsuleButton label="Back" icon={ChevronLeft} disabled={!canBack} onClick={() => onStep(-1)} />
      <span aria-hidden className="h-4 w-px bg-black/10 dark:bg-white/15" />
      <CapsuleButton label="Forward" icon={ChevronRight} disabled={!canForward} onClick={() => onStep(1)} />
    </Capsule>
  )
}

export { BackForward, Capsule, CAPSULE_BUTTON, CapsuleButton }

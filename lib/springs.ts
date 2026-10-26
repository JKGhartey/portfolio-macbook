import type { Transition } from "motion/react"

// Spring tokens from DESIGN.md §5.1. Bounce only after a gesture that carried momentum.
const spring = {
  default: { type: "spring", bounce: 0, visualDuration: 0.35 },
  snappy: { type: "spring", bounce: 0, visualDuration: 0.25 },
  move: { type: "spring", bounce: 0, visualDuration: 0.4 },
  momentum: { type: "spring", bounce: 0.2, visualDuration: 0.35 },
} satisfies Record<string, Transition>

export { spring }

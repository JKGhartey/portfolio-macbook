"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

function Switch({
  labelledBy,
  checked,
  onChange,
}: {
  labelledBy: string
  checked: boolean
  onChange: (on: boolean) => void
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={labelledBy}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative h-[22px] w-[38px] shrink-0 rounded-full transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
        checked ? "bg-tint" : "bg-black/15 dark:bg-white/20"
      )}
    >
      <span
        className={cn(
          "absolute top-[2px] left-[2px] size-[18px] rounded-full bg-white shadow-[0_1px_2px_rgb(0_0_0/0.3)] transition-transform motion-reduce:transition-none",
          checked && "translate-x-4"
        )}
      />
    </button>
  )
}

// A native range input in the accent colour; `ends` labels the two ends, like macOS's Small/Large
function Slider({
  ends,
  ...props
}: React.ComponentProps<"input"> & { ends?: [string, string] }) {
  return (
    <span className="flex items-center gap-2 text-[0.6875rem] text-neutral-500 dark:text-neutral-400">
      {ends?.[0]}
      <input type="range" {...props} className="w-44 accent-tint" />
      {ends?.[1]}
    </span>
  )
}

// macOS push button, matching Select
function PushButton(props: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      {...props}
      className="h-6 shrink-0 rounded-md bg-white px-2.5 shadow-[0_0_0_0.5px_rgb(0_0_0/0.15),0_1px_2px_rgb(0_0_0/0.1)] outline-none focus-visible:ring-2 focus-visible:ring-primary/60 active:bg-neutral-100 dark:bg-white/[0.12] dark:active:bg-white/20"
    />
  )
}

// macOS settings group: a rounded box of rows split by hairlines
function Group({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-4 divide-y divide-black/[0.07] rounded-xl bg-white px-3 shadow-[0_0_0_0.5px_rgb(0_0_0/0.08)] dark:divide-white/10 dark:bg-white/[0.06] dark:shadow-[inset_0_0_0_0.5px_rgb(255_255_255/0.1)]">
      {children}
    </div>
  )
}

function Row({
  label,
  id,
  detail,
  children,
}: {
  label: string
  id?: string
  detail?: string // grey text under the label, as in Battery's Energy Mode rows
  children: React.ReactNode
}) {
  return (
    <div className="flex min-h-11 items-center justify-between gap-4">
      <span className={detail ? "min-w-0 flex-1 py-2.5" : "shrink-0"}>
        {/* The control names itself with aria-labelledby={id} */}
        <span id={id}>{label}</span>
        {detail && (
          <span className="mt-0.5 block text-pretty text-neutral-500 dark:text-neutral-400">
            {detail}
          </span>
        )}
      </span>
      {children}
    </div>
  )
}

function Note({ children }: { children: React.ReactNode }) {
  return (
    <p className="-mt-2 mb-4 px-1 text-[0.6875rem] text-neutral-500 dark:text-neutral-400">
      {children}
    </p>
  )
}

export { Switch, Slider, PushButton, Group, Row, Note }

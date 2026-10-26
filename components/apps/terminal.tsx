"use client"

import * as React from "react"

import { OWNER } from "@/components/macos/about-panel"
import { CASE_STUDIES, SIDE_PROJECTS } from "@/lib/case-studies"
import { PROFILE } from "@/lib/profile"
import { run, type Me } from "@/lib/terminal"

const ME: Me = {
  ...OWNER,
  location: PROFILE.location,
  bio: PROFILE.bio[0],
  email: PROFILE.email,
  links: PROFILE.links,
  skills: PROFILE.skills,
  experience: PROFILE.experience,
  projects: [
    ...CASE_STUDIES.map((s) => ({
      name: s.name,
      title: s.title,
      url: s.site?.url,
    })),
    ...SIDE_PROJECTS.map((p) => ({
      name: p.name,
      title: p.tags.join(", "),
      url: p.site.url,
    })),
  ],
}

const PROMPT = "jerome@Jeromes-MacBook-Pro ~ %"
const now = new Date()
// "Mon Oct 26 18:59:21", the way zsh greets a new session
const LAST_LOGIN = `Last login: ${now.toDateString().slice(0, 10)} ${now.toTimeString().slice(0, 8)} on ttys000`

// The Terminal app: a zsh-looking prompt that answers a handful of commands (lib/terminal.ts). ↑/↓ walk the history.
// The real caret is hidden behind a block cursor drawn over the typed text: solid while focused, hollow when not
function Terminal() {
  const [lines, setLines] = React.useState<string[]>([
    LAST_LOGIN,
    "Type `help` to see what's here.",
  ])
  const [input, setInput] = React.useState("")
  const [caret, setCaret] = React.useState(0)
  const [focused, setFocused] = React.useState(false)
  const [history, setHistory] = React.useState<string[]>([])
  const [back, setBack] = React.useState(0) // how far up the history ↑ has gone; 0 is the line being typed
  const inputRef = React.useRef<HTMLInputElement>(null)
  const scrollRef = React.useRef<HTMLDivElement>(null)

  // Keeps the newest line in view. scrollTop, not scrollIntoView: that would also scroll the window frame around it
  React.useEffect(() => {
    const el = scrollRef.current!
    el.scrollTop = el.scrollHeight
  }, [lines])

  function submit() {
    const out = run(input, ME)
    setLines(
      out === "clear"
        ? []
        : [...lines, `${PROMPT} ${input}`, ...out, ...(out.length ? [""] : [])]
    )
    if (input.trim()) {
      setHistory([...history, input])
    }
    setInput("")
    setCaret(0)
    setBack(0)
  }

  function walk(step: 1 | -1) {
    const next = Math.min(history.length, Math.max(0, back + step))
    const line = next ? history[history.length - next] : ""
    setBack(next)
    setInput(line)
    setCaret(line.length)
  }

  return (
    <div
      ref={scrollRef}
      onClick={() => !getSelection()?.toString() && inputRef.current?.focus()}
      className="h-full overflow-y-auto bg-white px-3 py-2.5 font-[Menlo,ui-monospace,monospace] text-[0.8125rem] leading-[1.45] text-neutral-900 dark:bg-[#2a2f3a] dark:text-neutral-100"
    >
      <div role="log" aria-live="polite" className="whitespace-pre-wrap">
        {lines.map((line, i) => (
          <div key={i}>{line || " "}</div>
        ))}
      </div>
      <div className="flex gap-[1ch]">
        <span aria-hidden className="shrink-0">
          {PROMPT}
        </span>
        <div className="relative min-w-0 flex-1">
          <span aria-hidden className="break-all whitespace-pre-wrap">
            {input.slice(0, caret)}
            <span
              className={
                focused
                  ? "bg-neutral-400 text-white dark:bg-[#9c9c9d] dark:text-[#2a2f3a]"
                  : "outline outline-1 -outline-offset-1 outline-neutral-400 dark:outline-[#9c9c9d]"
              }
            >
              {input[caret] ?? " "}
            </span>
            {input.slice(caret + 1)}
          </span>
          <input
            ref={inputRef}
            autoFocus
            value={input}
            onChange={(event) => {
              setInput(event.target.value)
              setCaret(event.target.selectionStart ?? event.target.value.length)
            }}
            onSelect={(event) =>
              setCaret(event.currentTarget.selectionStart ?? input.length)
            }
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                submit()
              } else if (event.key === "ArrowUp" || event.key === "ArrowDown") {
                event.preventDefault()
                walk(event.key === "ArrowUp" ? 1 : -1)
              }
            }}
            aria-label="Command"
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            className="absolute inset-0 w-full bg-transparent text-transparent caret-transparent outline-none"
          />
        </div>
      </div>
    </div>
  )
}

export { Terminal }

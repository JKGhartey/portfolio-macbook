"use client"

import * as React from "react"
import { Check, Copy, Reply, Send } from "lucide-react"

import { badgeCleared, clearBadge } from "@/components/apps/use-badge"
import { mailto, OWNER, PROFILE } from "@/lib/profile"

const row = "flex min-h-11 items-center gap-2 border-b border-black/[0.07] px-5 text-[0.9375rem] dark:border-white/10"
const label = "shrink-0 text-neutral-500 dark:text-neutral-400"
const footer = "flex items-center gap-2 border-t border-black/[0.07] px-4 py-3 dark:border-white/10"
const primary =
  "ml-auto flex h-9 items-center gap-1.5 rounded-full bg-selection px-4 text-[0.875rem] font-medium text-white outline-none focus-visible:ring-2 focus-visible:ring-tint focus-visible:ring-offset-2 disabled:opacity-40"

// The message behind Mail's badge (lib/apps.ts), so the "1" has something to open
const WELCOME = {
  subject: "Thanks for stopping by",
  body: [
    "Hi,",
    "Thanks for looking around. If you're hiring for a senior product or frontend role, or building something where the interface has to feel right, I'd like to hear about it.",
    "Reply and your mail app opens with my address filled in. LinkedIn and GitHub are below if you'd rather start there.",
    "Jerome",
  ],
}

function Links() {
  return PROFILE.links.map((l) => (
    <a
      key={l.label}
      href={l.url}
      target="_blank"
      rel="noreferrer"
      className="rounded-full px-3 py-1.5 text-[0.8125rem] font-medium text-tint outline-none hover:bg-black/[0.05] focus-visible:ring-2 focus-visible:ring-tint dark:hover:bg-white/[0.08]"
    >
      {l.label}
    </a>
  ))
}

function Welcome({ onReply }: { onReply: () => void }) {
  return (
    <div className="flex h-full flex-col bg-white dark:bg-[#1e1e1e]">
      <div className={row}>
        <span className={label}>From:</span>
        <span className="min-w-0 flex-1 truncate">{OWNER.name}</span>
      </div>
      <div className={row}>
        <span className={label}>Subject:</span>
        <span className="min-w-0 flex-1 truncate font-medium">{WELCOME.subject}</span>
      </div>
      <div className="min-h-40 flex-1 space-y-3 overflow-y-auto px-5 py-4 text-[0.9375rem] leading-relaxed select-text">
        {WELCOME.body.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
      <div className={footer}>
        <Links />
        <button type="button" onClick={onReply} className={primary}>
          <Reply aria-hidden className="size-4" />
          Reply
        </button>
      </div>
    </div>
  )
}

// The Contact app, in either shell. The first time, it opens on my message (WELCOME) and clears Mail's badge; Reply,
// or any later open, goes to a Mail-style compose sheet. Send hands the draft to the visitor's mail app.
// Trade-off: mailto, no server; add an email API route if visitors without a mail app matter
function Contact() {
  const [reading, setReading] = React.useState(() => !badgeCleared("contact"))
  React.useEffect(() => clearBadge("contact"), [])
  // Filled in so a visitor only has to write the message; they can still change it
  const [subject, setSubject] = React.useState("Hello from your portfolio")
  const [body, setBody] = React.useState("")
  const [copied, setCopied] = React.useState(false)
  const [replied, setReplied] = React.useState(false) // focus moves to the message after Reply, not lost with its button

  async function copy() {
    try {
      await navigator.clipboard.writeText(PROFILE.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      // Clipboard blocked (insecure context, denied permission): the address is still on screen to select
    }
  }

  if (reading) {
    return (
      <Welcome
        onReply={() => {
          setSubject(`Re: ${WELCOME.subject}`)
          setReplied(true)
          setReading(false)
        }}
      />
    )
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        window.location.href = mailto(subject, body)
      }}
      className="flex h-full flex-col bg-white dark:bg-[#1e1e1e]"
    >
      <div className={row}>
        <span className={label}>To:</span>
        <span className="min-w-0 flex-1 truncate select-text">
          {OWNER.name} &lt;{PROFILE.email}&gt;
        </span>
        <button
          type="button"
          onClick={copy}
          aria-label={copied ? "Copied" : "Copy email address"}
          className="flex size-8 items-center justify-center rounded-full text-neutral-500 outline-none hover:bg-black/[0.05] focus-visible:ring-2 focus-visible:ring-tint dark:text-neutral-400 dark:hover:bg-white/[0.08]"
        >
          {copied ? <Check aria-hidden className="size-4" /> : <Copy aria-hidden className="size-4" />}
        </button>
      </div>
      <label className={row}>
        <span className={label}>Subject:</span>
        <input
          value={subject}
          onChange={(event) => setSubject(event.target.value)}
          className="min-w-0 flex-1 bg-transparent outline-none"
        />
      </label>
      <textarea
        aria-label="Message"
        autoFocus={replied}
        value={body}
        onChange={(event) => setBody(event.target.value)}
        placeholder="Hi Jerome,"
        className="min-h-40 flex-1 resize-none bg-transparent px-5 py-4 text-[0.9375rem] leading-relaxed outline-none placeholder:text-neutral-400"
      />
      <div className={footer}>
        <Links />
        <button type="submit" disabled={!body.trim()} className={primary}>
          <Send aria-hidden className="size-4" />
          Send
        </button>
      </div>
    </form>
  )
}

export { Contact }

"use client"

import * as React from "react"
import { ArrowUp } from "lucide-react"

import { mailto, OWNER } from "@/lib/profile"
import { cn } from "@/lib/utils"

type Message = { role: "user" | "assistant"; text: string; offline?: true }

const SUGGESTIONS = [
  "What are you working on right now?",
  "How did you lead the frontend at Renmo?",
  "What's your favourite part of this site?",
  "Are you open to new roles?",
]

// The Ask Me app: a chat with an assistant that answers as me, from my CV and case studies (app/api/ask).
// Replies stream in as plain text. When the route can't answer (no key, too many questions, an outage) the question goes by email.
// `question` is asked as soon as it opens: iOS Search hands over what you typed
function AskMe({ question }: { question?: string }) {
  const [messages, setMessages] = React.useState<Message[]>([])
  const [input, setInput] = React.useState("")
  const [busy, setBusy] = React.useState(false)
  const scrollRef = React.useRef<HTMLDivElement>(null)

  // Keeps the newest line in view. scrollTop, not scrollIntoView: that would also scroll the window frame around it
  React.useEffect(() => {
    const el = scrollRef.current!
    el.scrollTop = el.scrollHeight
  }, [messages])

  // Once, not on Strict Mode's second mount, or the question would go twice
  const asked = React.useRef(false)
  React.useEffect(() => {
    if (question && !asked.current) {
      asked.current = true
      ask(question)
    }
  })

  async function ask(question: string) {
    question = question.trim()
    if (!question || busy) {
      return
    }
    const history: Message[] = [...messages, { role: "user", text: question }]
    setMessages(history)
    setInput("")
    setBusy(true)
    const reply = (change: (m: Message) => Message) =>
      setMessages((ms) => [...ms.slice(0, -1), change(ms.at(-1)!)])
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history.filter((m) => !m.offline).map(({ role, text }) => ({ role, text })) }),
      })
      if (!res.ok || !res.body) {
        throw new Error(String(res.status))
      }
      setMessages((ms) => [...ms, { role: "assistant", text: "" }])
      // A reader, not for-await: Safari before 26 can't iterate a ReadableStream
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader()
      for (let r = await reader.read(); !r.done; r = await reader.read()) {
        const text = r.value
        reply((m) => ({ ...m, text: m.text + text }))
      }
    } catch {
      setMessages((ms) => [
        ...ms.filter((m) => m.role === "user" || m.text),
        { role: "assistant", text: question, offline: true },
      ])
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex h-full flex-col bg-white dark:bg-[#1e1e1e]">
      <div ref={scrollRef} role="log" aria-live="polite" className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
        {messages.length === 0 && (
          <div className="mx-auto flex max-w-[420px] flex-col items-center pt-6 text-center">
            <h2 className="text-[1.25rem] font-bold">Ask me anything</h2>
            <p className="mt-1 text-[0.875rem] text-neutral-500 dark:text-neutral-400">
              About my work, how I build, or what I&apos;m looking for. An AI answers for me, from my CV, case studies
              and notes.
            </p>
            <ul className="mt-5 flex w-full flex-col gap-2">
              {SUGGESTIONS.map((s) => (
                <li key={s}>
                  <button
                    type="button"
                    onClick={() => ask(s)}
                    className="w-full rounded-xl bg-black/[0.04] px-4 py-2.5 text-left text-[0.875rem] outline-none hover:bg-black/[0.07] focus-visible:ring-2 focus-visible:ring-tint dark:bg-white/[0.06] dark:hover:bg-white/[0.1]"
                  >
                    {s}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="flex flex-col gap-2">
          {messages.map((m, i) => (
            <div
              key={i}
              className={cn(
                "max-w-[80%] rounded-[18px] px-3.5 py-2 text-[0.9375rem] leading-snug whitespace-pre-wrap",
                m.role === "user" ? "self-end bg-selection text-white" : "self-start bg-black/[0.06] dark:bg-white/[0.1]"
              )}
            >
              {m.offline ? (
                <>
                  I can&apos;t answer here just yet.{" "}
                  <a
                    href={mailto("A question from your portfolio", m.text)}
                    className="font-medium text-tint underline-offset-2 hover:underline"
                  >
                    Email this question to {OWNER.name.split(" ")[0]}
                  </a>{" "}
                  and I&apos;ll reply myself.
                </>
              ) : (
                m.text || "…"
              )}
            </div>
          ))}
        </div>
        <div />
      </div>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          ask(input)
        }}
        className="flex shrink-0 items-center gap-2 border-t border-black/[0.07] p-3 dark:border-white/10"
      >
        <input
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Ask a question"
          aria-label="Question"
          className="h-9 min-w-0 flex-1 rounded-full bg-black/[0.05] px-4 text-[0.9375rem] outline-none focus-visible:ring-2 focus-visible:ring-tint dark:bg-white/[0.08]"
        />
        <button
          type="submit"
          disabled={!input.trim() || busy}
          aria-label="Send"
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-tint text-white outline-none focus-visible:ring-2 focus-visible:ring-tint focus-visible:ring-offset-2 disabled:opacity-40"
        >
          <ArrowUp aria-hidden className="size-5" strokeWidth={2.5} />
        </button>
      </form>
    </div>
  )
}

export { AskMe }

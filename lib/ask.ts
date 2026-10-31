// Ask Me's request checks (app/api/ask): the chat a visitor sends, and how often they can send one. Every question
// costs money, so anything that isn't a short, well-formed conversation never reaches the model

type Turn = { role: "user" | "assistant"; content: string }

const MAX_QUESTION = 1000 // characters a visitor can type in one question
const MAX_REPLY = 4000 // a reply sent back as history: the client echoes the model's earlier answers
const MAX_MESSAGES = 19 // ten questions and the nine answers between them

// The client's `{ role, text }[]` → turns for the model: starts and ends on a question, alternates, nothing empty or
// overlong. Anything else → null
function toTurns(body: unknown): Turn[] | null {
  const messages = (body as { messages?: unknown } | null)?.messages
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > MAX_MESSAGES || messages.length % 2 === 0) {
    return null
  }
  const turns: Turn[] = []
  for (const [i, m] of messages.entries()) {
    const role = i % 2 === 0 ? "user" : "assistant"
    const text = typeof m?.text === "string" ? m.text.trim() : ""
    if (m?.role !== role || !text || text.length > (role === "user" ? MAX_QUESTION : MAX_REPLY)) {
      return null
    }
    turns.push({ role, content: text })
  }
  return turns
}

// A sliding window per visitor: `limit` questions every `windowMs`. `log` holds each visitor's recent question times.
// Trade-off: the log lives in one server instance's memory, so a visitor spread across instances gets more; the AI
// Gateway key's budget is the real spending cap. A Vercel Firewall rate-limit rule is the upgrade if that bites
function allow(log: Map<string, number[]>, visitor: string, now: number, limit = 20, windowMs = 10 * 60_000) {
  const recent = (log.get(visitor) ?? []).filter((t) => now - t < windowMs)
  const ok = recent.length < limit
  if (ok) {
    recent.push(now)
  }
  log.set(visitor, recent)
  return ok
}

export { allow, MAX_QUESTION, toTurns, type Turn }

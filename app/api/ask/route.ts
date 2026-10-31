import Anthropic from "@anthropic-ai/sdk"

import { allow, toTurns } from "@/lib/ask"
import { PROFILE } from "@/lib/profile"

import { SYSTEM } from "./prompt"

// Ask Me's backend: a model behind Vercel's AI Gateway (its Anthropic Messages endpoint), answering from ./prompt.ts.
// The reply streams back as plain text, which components/apps/ask-me.tsx appends as it arrives. Anything that fails
// before the first word is an error status, and the app offers to email the question instead.
// Trade-off: Qwen 3.7 Flash, because the Gateway's free tier serves it and not Claude. It kept to the rules in my tests
// (no invented facts, declined off-topic asks). With paid credits, "anthropic/claude-haiku-5.5" drops straight in
const MODEL = "alibaba/qwen3.7-flash"
const GATEWAY = "https://ai-gateway.vercel.sh"

const recent = new Map<string, number[]>() // each visitor's recent questions (lib/ask.ts allow)

const fail = (status: number, error: string) => Response.json({ error }, { status })

export async function POST(request: Request) {
  const apiKey = process.env.AI_GATEWAY_API_KEY
  if (!apiKey) {
    return fail(503, "Ask Me isn't connected")
  }
  const turns = toTurns(await request.json().catch(() => null))
  if (!turns) {
    return fail(400, "Send a short question")
  }
  const visitor = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown"
  if (!allow(recent, visitor, Date.now())) {
    return fail(429, "That's a lot of questions. Email me instead")
  }

  const client = new Anthropic({ apiKey, authToken: null, baseURL: GATEWAY })
  let events
  try {
    events = await client.messages.create(
      {
        model: MODEL,
        max_tokens: 1024, // answers are a few sentences; this caps what a runaway one costs
        thinking: { type: "disabled" }, // thinking first made the first word take ~12s; answers were as good without
        system: [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }],
        messages: turns,
        stream: true,
      },
      { signal: request.signal }
    )
  } catch (error) {
    console.error("ask: request failed", error)
    return fail(503, "Ask Me is unavailable")
  }

  const encoder = new TextEncoder()
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      let said = false
      try {
        for await (const event of events) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
            said = true
            controller.enqueue(encoder.encode(event.delta.text))
          }
        }
      } catch (error) {
        console.error("ask: stream broke", error)
      }
      // A refusal or a stream that broke before any text: still answer, and hand over to email
      if (!said) {
        controller.enqueue(encoder.encode(`I'd rather answer that one myself. Email me at ${PROFILE.email}.`))
      }
      controller.close()
    },
    cancel() {
      events.controller.abort()
    },
  })
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } })
}

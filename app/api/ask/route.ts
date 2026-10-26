// Ask Me's backend. No model is wired up yet (owner's call), so it answers 503 and the app offers email instead.
// To connect one: stream a reply grounded in lib/profile.ts, the CV and content/case-studies, as plain text
// (the client appends chunks as they arrive), and validate `messages` before sending them on
export async function POST() {
  return Response.json({ error: "Ask Me isn't connected yet" }, { status: 503 })
}

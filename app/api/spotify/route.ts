import { getTrack } from "@/lib/spotify"

// Polled by the Spotify widget. A failure answers 502 so the widget keeps the track it already shows.
export async function GET() {
  try {
    return Response.json(await getTrack())
  } catch {
    return Response.json(null, { status: 502 })
  }
}

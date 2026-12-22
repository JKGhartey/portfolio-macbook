import { readFile } from "node:fs/promises"
import { join } from "node:path"
import { ImageResponse } from "next/og"

import { OWNER, PROFILE } from "@/lib/profile"

// The link preview is the desktop's name card (components/macos/profile-widget.tsx), filling the frame: the first
// thing on the site, big enough to read as a thumbnail. Built from OWNER and PROFILE, so a new title or pitch can't
// leave a stale picture behind. Satori renders it: flexbox only, and fonts must be TTF/OTF (assets/og)

export const alt = `${OWNER.name}, ${OWNER.role} in ${PROFILE.location}: ${PROFILE.pitch}`
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

const dir = join(process.cwd(), "assets/og")

const [avatar, inter500, inter600, inter700] = await Promise.all([
  readFile(join(dir, "avatar.png"), "base64").then((b) => `data:image/png;base64,${b}`),
  readFile(join(dir, "inter-500.ttf")),
  readFile(join(dir, "inter-600.ttf")),
  readFile(join(dir, "inter-700.ttf")),
])

// The widget's colours and pills, at 2.4× its size
const label = "rgb(23,23,23)"
const secondary = "rgb(115,115,115)"
const grey = "rgba(0,0,0,0.06)"
const pill = { display: "flex", alignItems: "center", borderRadius: 999, fontWeight: 600 }
const button = { ...pill, height: 76, padding: "0 34px", fontSize: 30 }

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          padding: "68px 76px 72px",
          background: "white",
          color: label,
          fontFamily: "Inter",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 32 }}>
          <img
            alt=""
            src={avatar}
            width={156}
            height={156}
            style={{ borderRadius: 999, background: "rgb(245,245,245)", boxShadow: "0 0 0 1.5px rgba(0,0,0,0.15)" }}
          />
          <div style={{ display: "flex", flexDirection: "column", flexGrow: 1, gap: 10 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ fontSize: 84, fontWeight: 700, letterSpacing: "-0.02em", lineHeight: 1 }}>{OWNER.name}</div>
              <div style={{ ...pill, height: 52, padding: "0 22px", fontSize: 26, background: grey }}>Contact</div>
            </div>
            <div style={{ fontSize: 36, fontWeight: 500, color: secondary }}>
              {`${OWNER.role} · ${PROFILE.location.split(",")[0]}`}
            </div>
          </div>
        </div>

        <div style={{ fontSize: 54, fontWeight: 500, lineHeight: 1.25, letterSpacing: "-0.015em" }}>{PROFILE.pitch}</div>

        <div style={{ display: "flex", gap: 16 }}>
          <div style={{ ...button, background: "#0a63d6", color: "white" }}>See my best work</div>
          <div style={{ ...button, background: grey }}>All projects</div>
          <div style={{ ...button, background: grey }}>CV</div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Inter", data: inter500, weight: 500, style: "normal" },
        { name: "Inter", data: inter600, weight: 600, style: "normal" },
        { name: "Inter", data: inter700, weight: 700, style: "normal" },
      ],
    },
  )
}

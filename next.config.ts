import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  images: {
    // Album art for the Spotify widget
    remotePatterns: [{ protocol: "https", hostname: "i.scdn.co", pathname: "/image/**" }],
  },
  // Case-study write-ups (content/case-studies/*.md) import as plain strings
  turbopack: {
    rules: { "*.md": { type: "text" } },
  },
}

export default nextConfig

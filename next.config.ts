import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      // Album art for the Spotify widget
      { protocol: "https", hostname: "i.scdn.co", pathname: "/image/**" },
      // Book covers for the reading widget, from Apple Books
      { protocol: "https", hostname: "*.mzstatic.com", pathname: "/image/**" },
    ],
  },
  // Case-study write-ups (content/case-studies/*.md) import as plain strings
  turbopack: {
    rules: { "*.md": { type: "text" } },
  },
}

export default nextConfig

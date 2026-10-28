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
  // The CV's old file name, in case it was shared before the title changed
  async redirects() {
    return [
      {
        source: "/resume/Jerome_Ghartey_Lead_Frontend_Developer_CV.pdf",
        destination: "/resume/Jerome_Ghartey_Senior_Frontend_Engineer_CV.pdf",
        permanent: true,
      },
    ]
  },
  // Case-study write-ups (content/case-studies/*.md) import as plain strings
  turbopack: {
    rules: { "*.md": { type: "text" } },
  },
}

export default nextConfig

import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      // Album art for the Spotify widget
      { protocol: "https", hostname: "i.scdn.co", pathname: "/image/**" },
    ],
  },
  // Old CV links: an earlier file name, and the path the previous site served it from
  async redirects() {
    return [
      {
        source: "/assets/Jerome_Ghartey_Senior_Frontend_Developer_CV.pdf",
        destination: "/resume/Jerome_Ghartey_Senior_Product_Engineer_CV.pdf",
        permanent: true,
      },
      {
        source: "/resume/Jerome_Ghartey_Lead_Frontend_Developer_CV.pdf",
        destination: "/resume/Jerome_Ghartey_Senior_Product_Engineer_CV.pdf",
        permanent: true,
      },
      {
        source: "/resume/Jerome_Ghartey_Senior_Frontend_Engineer_CV.pdf",
        destination: "/resume/Jerome_Ghartey_Senior_Product_Engineer_CV.pdf",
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

import type { MetadataRoute } from "next"

import { OWNER } from "@/lib/profile"

// "Add to Home Screen": the JG icon, and the site opens full screen like the app it imitates
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${OWNER.name}, ${OWNER.role}`,
    short_name: OWNER.name,
    start_url: "/",
    display: "standalone",
    background_color: "#0a0a0a",
    theme_color: "#0a0a0a",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  }
}

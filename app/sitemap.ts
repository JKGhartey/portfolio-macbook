import type { MetadataRoute } from "next"

import { SITE_URL } from "@/lib/profile"

// One page: everything else opens in a window on the desktop
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: SITE_URL, lastModified: new Date() }]
}

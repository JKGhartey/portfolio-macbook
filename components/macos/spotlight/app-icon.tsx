import Image from "next/image"

import type { App } from "@/lib/apps"

function AppIcon({ app, size }: { app: App; size: number }) {
  return app.image ? (
    <Image
      src={app.image}
      alt=""
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className="shrink-0 object-cover object-top"
    />
  ) : (
    <app.icon
      aria-hidden
      style={{ width: size * 0.8, height: size * 0.8 }}
      className="shrink-0"
    />
  )
}

export { AppIcon }

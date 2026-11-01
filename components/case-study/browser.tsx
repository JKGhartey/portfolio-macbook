import Image from "next/image"
import { ArrowUpRight } from "lucide-react"

import type { Site } from "@/lib/case-studies"

// The live site, inside the window. Sites that refuse to be framed get a screenshot and a way out instead of a blank
// page (lib/case-studies.ts `embeddable`). A frame swallows clicks before the window sees them, so it ignores the
// pointer until its window is in front: the first click raises the window, like macOS
function Browser({ project, active = true }: { project: { name: string; site: Site }; active?: boolean }) {
  const { site } = project

  if (site.embeddable) {
    return (
      <iframe
        src={site.url}
        title={project.name}
        sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
        className={`size-full bg-white ${active ? "" : "pointer-events-none"}`}
      />
    )
  }

  return (
    <div className="flex h-full flex-col items-center justify-center gap-4 overflow-y-auto bg-neutral-100 p-6 dark:bg-neutral-900">
      {site.screenshot && (
        <div className="relative aspect-[16/10] w-full max-w-[640px] overflow-hidden rounded-lg shadow-[0_0_0_0.5px_rgb(0_0_0/0.12),0_4px_16px_rgb(0_0_0/0.12)]">
          <Image src={site.screenshot} alt={`${site.label} home page`} fill sizes="640px" className="object-cover object-top" />
        </div>
      )}
      <p className="text-[0.8125rem] text-neutral-500 dark:text-neutral-400">{site.label} can&rsquo;t be shown here</p>
      <a
        href={site.url}
        target="_blank"
        rel="noopener"
        className="flex items-center gap-1 rounded-full bg-selection px-4 py-1.5 text-[0.8125rem] font-medium text-white outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
      >
        Open {site.label}
        <ArrowUpRight aria-hidden className="size-4" />
      </a>
    </div>
  )
}

export { Browser }

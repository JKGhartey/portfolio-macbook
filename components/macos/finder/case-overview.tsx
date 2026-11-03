import Image from "next/image"
import { ArrowRight } from "lucide-react"

import { caseStudy, folderProject } from "@/lib/case-studies"

// The case study a Case Studies folder leads with: its own, or a group's first (Renmo's is the end-to-end flow,
// the tour's Renmo stop)
function leadStudy(slug: string) {
  const folder = folderProject(slug)
  return folder && "studies" in folder ? caseStudy(folder.studies[0]) : caseStudy(slug)
}

// The screenshot a case-study folder shows in Gallery view, preview and strip alike
const coverOf = (slug: string) => leadStudy(slug)?.screenshots[0]?.src

// A case-study folder in Gallery view: the project at a glance (its screenshot, what it is, my role) and a way
// straight into its Read Me, so the overview never needs a double-click
function CaseOverview({ name, slug, onOpenReadMe }: { name: string; slug: string; onOpenReadMe: (slug: string) => void }) {
  const study = leadStudy(slug)
  if (!study) {
    return null
  }
  // The summary's first sentence says what the product is; the rest is detail for the Read Me
  const description = study.summary.text.split(/(?<=\.)\s/)[0]

  return (
    <article className="flex w-full max-w-[720px] items-center gap-6">
      <div className="relative aspect-[16/10] min-w-0 flex-[3] overflow-hidden rounded-lg shadow-[0_0_0_0.5px_rgb(0_0_0/0.12),0_4px_16px_rgb(0_0_0/0.12)]">
        <Image src={coverOf(slug)!} alt={`${name} screenshot`} fill sizes="420px" className="object-cover object-top" />
      </div>
      <div className="min-w-0 flex-[2]">
        <h3 className="text-[1.25rem] leading-tight font-bold">{name}</h3>
        <p className="mt-2 text-[0.875rem] leading-snug">{description}</p>
        <p className="mt-3 text-[0.6875rem] font-semibold tracking-wide text-neutral-500 uppercase dark:text-neutral-400">
          My role
        </p>
        <p className="text-[0.875rem] leading-snug">{study.role}</p>
        <button
          type="button"
          onClick={() => onOpenReadMe(study.slug)}
          className="mt-4 flex h-8 items-center gap-1.5 rounded-full bg-selection px-3.5 text-[0.8125rem] font-semibold text-white outline-none hover:brightness-110 focus-visible:ring-2 focus-visible:ring-tint/60 focus-visible:ring-offset-2"
        >
          Open case study
          <ArrowRight aria-hidden className="size-3.5" strokeWidth={2.5} />
        </button>
      </div>
    </article>
  )
}

export { CaseOverview, coverOf }

import { WRITE_UPS } from "@/components/case-study/content"
import type { CaseStudy } from "@/lib/case-studies"
import { readingMinutes } from "@/lib/markdown"

// The top of Read Me, and what Gallery view previews for it: the case study in ten seconds
function SummaryCard({ study }: { study: CaseStudy }) {
  const facts = [
    ["Role", study.role],
    ["Timeline", study.timeline],
    ["Team", study.team.length === 1 ? "Just me" : `${study.team.length} people`],
  ]

  return (
    <section className="rounded-xl bg-black/[0.04] p-4 text-[0.875rem] leading-relaxed dark:bg-white/[0.06]">
      <dl className="grid grid-cols-3 gap-3">
        {facts.map(([term, detail]) => (
          <div key={term} className="min-w-0">
            <dt className="text-[0.6875rem] font-semibold tracking-wide text-neutral-500 uppercase dark:text-neutral-400">
              {term}
            </dt>
            <dd className="leading-snug">{detail}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3">{study.summary.text}</p>
      <ul className="mt-2 list-disc space-y-0.5 pl-5">
        {study.summary.outcomes.map((o) => (
          <li key={o}>{o}</li>
        ))}
      </ul>
      <p className="mt-3 text-[0.8125rem] text-neutral-500 dark:text-neutral-400">
        Full case study · {readingMinutes(WRITE_UPS[study.slug])} min read ↓
      </p>
    </section>
  )
}

export { SummaryCard }

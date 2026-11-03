import type { Slug } from "@/lib/case-studies"

type Tech = { stack: string; part: string; hardest: string; checked: string }

// The engineering at a glance, under the summary card, for readers who want that before the story. Each line is
// drawn from the write-up (content/case-studies) and the CV; the write-up has the detail
const TECH: Partial<Record<Slug, Tech>> = {
  papermap: {
    stack: "Next.js, TypeScript, shadcn/ui, React Query, Framer Motion",
    part: "The chat onboarding, the layer that turns AI answers into charts, the component library, the app shell and the workflow builder's UI.",
    hardest:
      "Alan, the AI, answers in JSON. I built a schema-driven layer that renders those answers as interactive charts with variations to switch between, and renders sample data exactly like real data.",
    checked:
      "Onboarding completion and chart engagement before and after release: up about 50% and 40% by the team's estimate, not a controlled test.",
  },
  "renmo-flow": {
    stack: "Next.js, TypeScript, TanStack Query and Table, Zustand, React Hook Form with Zod",
    part: "As frontend Tech Lead: how the three apps are built and hand an application to each other, code review, and the end-to-end testing.",
    hardest:
      "One application shared by three apps and four roles. Every step one person takes has to reach the next person in a different app, each role seeing only its part, rejections and stalled applications included.",
    checked:
      "A browser agent played the client, the admin and the officer on one application. I fixed the broken handoffs it found and re-ran the flow until it went through clean.",
  },
  "renmo-client": {
    stack: "Next.js 15, TypeScript, Tailwind CSS, TanStack Query, React Hook Form with Zod, Zustand, next-intl",
    part: "As frontend Tech Lead: the app's route groups and query hooks, the pre-qualification and verification flows, and the landlord and agent dashboards, in Twi from the start.",
    hardest:
      "Verification that branches by financing type: income, documents, the Ghana Card, bank linking through Mono and an in-browser selfie check with face-api.js. The rules live in shared Zod schemas, so someone under the GHS 1,500 minimum finds out at the income step, not after three uploads.",
    checked:
      "Mixpanel on every funnel step, from landing views to verification drop-offs, shows where people leave. Later navigation and financing work contributed to about 35% higher retention, by the team's estimate, not a controlled test.",
  },
  "renmo-super-admin": {
    stack: "Next.js, TypeScript, TanStack Query and Table, Recharts",
    part: "As frontend Tech Lead: the role config both sidebars draw from, the shared table pattern, the BPM flows end to end, and the Recharts dashboard that replaced Power BI.",
    hardest:
      "Five departments and six roles in one app of 270+ files. One route config drives both sidebars and is checked at the layout, so a restricted page never renders and a new route is one edit.",
    checked:
      "The table pattern held: Debt Recovery's date-range filters and exports went in as columns and a query. The rebuilt dashboard cut time to a decision by about 40% and reporting delays by about 50%, by the team's estimate, not a controlled test.",
  },
  balliq: {
    stack: "Flutter, Hooks Riverpod, go_router, Supabase. The site: Next.js 16, React 19, Tailwind CSS 4",
    part: "Most of the app's screens, its dark mode, the French localisation, and the landing page.",
    hardest:
      "French runs longer than English, and the tab bar, mode cards and dialog buttons overflowed. I fixed each layout rather than cut the translations, and pinned dialogs' main button outside the scrolling area.",
    checked: "A regression test renders the screens in French and fails on any overflow. The app passed App Store and Google Play review.",
  },
}

function TechSummary({ slug }: { slug: string }) {
  const tech = TECH[slug as Slug]
  if (!tech) {
    return null
  }
  const rows = [
    ["Stack", tech.stack],
    ["My part", tech.part],
    ["Hardest problem", tech.hardest],
    ["How I checked it", tech.checked],
  ]

  return (
    <section aria-label="Technical summary" className="mt-3 rounded-xl bg-black/[0.04] p-4 text-[0.875rem] leading-snug dark:bg-white/[0.06]">
      <dl className="grid gap-x-4 gap-y-2.5 sm:grid-cols-[128px_1fr]">
        {rows.map(([term, detail]) => (
          <div key={term} className="contents">
            <dt className="text-[0.6875rem] font-semibold tracking-wide text-neutral-500 uppercase sm:pt-0.5 dark:text-neutral-400">{term}</dt>
            <dd className="-mt-2 sm:mt-0">{detail}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

export { TechSummary }

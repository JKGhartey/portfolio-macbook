import Image from "next/image"
import { ArrowRight } from "lucide-react"

import { CASE_STUDIES, SIDE_PROJECTS } from "@/lib/case-studies"
import { mailto, PROFILE } from "@/lib/profile"
import { cn } from "@/lib/utils"

const FAVOURITES = CASE_STUDIES.filter((s) => s.site)
// Side projects have no favicons, so they get Safari's generated monogram tiles, one system colour each
const TILE_COLOURS = ["bg-[#007AFF]", "bg-[#34C759]", "bg-[#FF9500]", "bg-[#AF52DE]", "bg-[#FF2D55]", "bg-[#30B0C7]", "bg-[#5856D6]", "bg-[#FF3B30]"]
const LINKEDIN = PROFILE.links.find((l) => l.label === "LinkedIn")

// Type roles from DESIGN.md §4.3
const headline = "text-[1.0625rem] leading-[1.3] font-semibold tracking-[-0.01em]"
const secondary = "text-black/50 dark:text-white/55"

// Links' Start Page, like Safari's: the live sites behind the case studies, each with a way into its story, then the
// side projects, then a way to get in touch. `onSite` opens a site (a new tab on the Mac), `onStory` its Read Me.
// `compact` (phones) leaves the title to the screen's own large title
function StartPage({
  onSite,
  onStory,
  compact,
}: {
  onSite: (slug: string) => void
  onStory: (slug: string) => void
  compact?: boolean
}) {
  return (
    <div className="mx-auto max-w-[760px] text-black/85 dark:text-white/85">
      <header className={compact ? "mb-6" : "mb-9"}>
        {!compact && <h1 className="text-[1.75rem] leading-[1.2] font-bold tracking-[-0.02em] text-black dark:text-white">The work, live</h1>}
        <p className={cn("text-[1rem] leading-normal", secondary, !compact && "mt-1.5")}>
          Sites from my case studies and side projects. Open one, or read how I built it.
        </p>
      </header>

      <section aria-labelledby="start-favourites" className="mb-9">
        <h2 id="start-favourites" className={cn(headline, "mb-3.5")}>
          Favourites
        </h2>
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-x-5 gap-y-6">
          {FAVOURITES.map((s) => (
            <li key={s.slug} className="flex flex-col">
              <button type="button" onClick={() => onSite(s.slug)} className="group rounded-xl text-left outline-none focus-visible:ring-2 focus-visible:ring-tint">
                <span className="relative block aspect-[16/10] overflow-hidden rounded-[10px] bg-neutral-100 shadow-[0_0_0_0.5px_rgb(0_0_0/0.12),0_2px_8px_rgb(0_0_0/0.08)] transition-shadow group-hover:shadow-[0_0_0_0.5px_rgb(0_0_0/0.12),0_8px_20px_rgb(0_0_0/0.16)] dark:bg-neutral-800 dark:shadow-[0_0_0_0.5px_rgb(255_255_255/0.12),0_2px_8px_rgb(0_0_0/0.3)]">
                  {s.site!.screenshot && (
                    <Image
                      src={s.site!.screenshot}
                      alt=""
                      fill
                      sizes="(max-width: 600px) 50vw, 200px"
                      className="object-cover object-top transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none"
                    />
                  )}
                </span>
                <span className="mt-2.5 block truncate text-[0.875rem] leading-[1.3] font-semibold tracking-[-0.005em]">{s.name}</span>
                <span className={cn("mt-0.5 line-clamp-2 block text-[0.8125rem] leading-[1.35]", secondary)}>{s.comment.split(" · ")[0]}</span>
              </button>
              <button
                type="button"
                onClick={() => onStory(s.slug)}
                className="mt-1.5 flex items-center gap-1 self-start rounded text-[0.8125rem] leading-[1.35] font-medium text-tint outline-none hover:underline focus-visible:ring-2 focus-visible:ring-tint"
              >
                Read the story
                <ArrowRight aria-hidden className="size-3.5" strokeWidth={2.25} />
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="start-side" className="mb-9">
        <h2 id="start-side" className={cn(headline, "mb-3.5")}>
          Side projects
        </h2>
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(76px,1fr))] gap-x-2 gap-y-5">
          {SIDE_PROJECTS.map((p, i) => (
            <li key={p.slug}>
              <button
                type="button"
                onClick={() => onSite(p.slug)}
                className="group flex w-full flex-col items-center gap-1.5 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-tint"
              >
                <span
                  aria-hidden
                  className={cn(
                    "flex size-14 items-center justify-center rounded-[13px] text-[1.375rem] font-semibold text-white shadow-[inset_0_0.5px_0_rgb(255_255_255/0.4),0_1px_3px_rgb(0_0_0/0.18)] transition-transform group-hover:scale-105 group-active:scale-95 motion-reduce:transition-none",
                    TILE_COLOURS[i % TILE_COLOURS.length]
                  )}
                >
                  {p.name[0]}
                </span>
                <span className="line-clamp-2 text-center text-[0.6875rem] leading-[1.2] font-medium tracking-[0.01em]">{p.name}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-black/[0.04] p-5 dark:bg-white/[0.06]">
        <div>
          <h2 className={headline}>Like what you see?</h2>
          <p className={cn("mt-0.5 text-[0.8125rem] leading-[1.35]", secondary)}>Tell me about what you&rsquo;re building.</p>
        </div>
        <div className="flex gap-2">
          <a
            href={mailto("Hello from your portfolio")}
            className="flex h-8 items-center rounded-full bg-selection px-4 text-[0.8125rem] font-semibold text-white outline-none active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-tint focus-visible:ring-offset-2"
          >
            Email me
          </a>
          {LINKEDIN && (
            <a
              href={LINKEDIN.url}
              target="_blank"
              rel="noopener"
              className="flex h-8 items-center rounded-full bg-black/[0.06] px-4 text-[0.8125rem] font-semibold outline-none active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-tint dark:bg-white/[0.1]"
            >
              LinkedIn
            </a>
          )}
        </div>
      </section>
    </div>
  )
}

export { StartPage }

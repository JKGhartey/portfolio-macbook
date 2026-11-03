"use client"

import * as React from "react"
import Image from "next/image"
import { useReducedMotion } from "motion/react"

import { WRITE_UPS } from "@/components/case-study/content"
import { SummaryCard } from "@/components/case-study/summary-card"
import { TechSummary } from "@/components/case-study/tech-summary"
import { openFromCard } from "@/components/macos/profile-widget"
import type { CaseStudy, SideProject } from "@/lib/case-studies"
import { outline, parseMarkdown, type Block, type Inline } from "@/lib/markdown"
import { cn } from "@/lib/utils"

// A case study's Read Me: title, summary card, then the full write-up, with a contents sidebar like a long document.
// A side project's is its name and its shorter write-up. `compact` (phones) drops the sidebar. Sections are found by data-section, not id, so two open Read Mes can't clash
function ReadMe({ study, compact }: { study: CaseStudy | SideProject; compact?: boolean }) {
  const reduceMotion = useReducedMotion()
  const scrollRef = React.useRef<HTMLDivElement>(null)
  const blocks = React.useMemo(() => parseMarkdown(WRITE_UPS[study.slug]), [study.slug])
  const sections = [{ id: "summary", text: "Summary" }, ...outline(blocks)]
  const [current, setCurrent] = React.useState("summary")

  // The current section is the last one whose heading has scrolled past the top third of the view. Measured in
  // scroll coordinates (offsetTop), not on-screen boxes, so the window's opening scale animation can't skew it
  React.useEffect(() => {
    const root = scrollRef.current
    if (!root || compact) {
      return
    }
    function onScroll() {
      const line = root!.scrollTop + root!.clientHeight / 3
      const passed = [...root!.querySelectorAll<HTMLElement>("[data-section]")].filter((el) => el.offsetTop <= line)
      setCurrent(passed.at(-1)?.dataset.section ?? "summary")
    }
    root.addEventListener("scroll", onScroll, { passive: true })
    return () => root.removeEventListener("scroll", onScroll)
  }, [compact])

  function jump(id: string) {
    scrollRef.current
      ?.querySelector(`[data-section="${id}"]`)
      ?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" })
  }

  return (
    <div className="flex h-full">
      {!compact && (
        <nav aria-label="Contents" className="material-sidebar w-[200px] shrink-0 overflow-y-auto px-2.5 py-3 text-[0.8125rem]">
          <p className="px-2.5 pb-1 text-[0.6875rem] font-semibold text-neutral-500 dark:text-neutral-400">Contents</p>
          {sections.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-current={current === s.id ? "true" : undefined}
              onClick={() => jump(s.id)}
              className={cn(
                "block w-full rounded-full px-2.5 py-1 text-left leading-snug outline-none focus-visible:ring-2 focus-visible:ring-primary/60",
                current === s.id && "bg-black/[0.08] font-semibold dark:bg-white/[0.12]"
              )}
            >
              {s.text}
            </button>
          ))}
        </nav>
      )}
      {/* relative: headings' offsetTop is measured from here */}
      <div ref={scrollRef} className="relative min-w-0 flex-1 overflow-y-auto bg-white dark:bg-[#1e1e1e]">
        <article className={cn("mx-auto max-w-[680px] pb-16 text-[0.9375rem] leading-relaxed", compact ? "px-5 pt-4" : "px-10 pt-8")}>
          <h1 data-section="summary" className="scroll-mt-6 text-[1.75rem] leading-tight font-bold">
            {"title" in study ? study.title : study.name}
          </h1>
          {"summary" in study && (
            <div className="mt-4">
              <SummaryCard study={study} />
              <TechSummary slug={study.slug} />
            </div>
          )}
          {blocks.map((block, i) => (
            <BlockView key={i} block={block} />
          ))}
          {"summary" in study && <NextStep />}
        </article>
      </div>
    </div>
  )
}

// The end of a case study is where a recruiter decides, and the name card is behind the window by then: offer the
// same Contact and CV it does
function NextStep() {
  const button =
    "flex h-8 items-center rounded-full px-3.5 text-[0.8125rem] font-semibold outline-none focus-visible:ring-2 focus-visible:ring-tint/60 focus-visible:ring-offset-2"
  return (
    <section className="mt-12 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-black/[0.04] p-4 dark:bg-white/[0.06]">
      <p className="font-semibold">Want to talk about this work?</p>
      <div className="flex gap-1.5">
        <button type="button" onClick={(e) => openFromCard("contact", e.currentTarget)} className={cn(button, "bg-selection text-white hover:brightness-110")}>
          Contact me
        </button>
        <button
          type="button"
          onClick={(e) => openFromCard("resume", e.currentTarget)}
          className={cn(button, "bg-black/[0.06] hover:bg-black/[0.1] dark:bg-white/[0.12] dark:hover:bg-white/[0.18]")}
        >
          CV
        </button>
      </div>
    </section>
  )
}

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case "heading":
      return block.level === 2 ? (
        <h2 data-section={block.id} className="mt-10 scroll-mt-6 text-[1.375rem] leading-tight font-bold">
          {block.text}
        </h2>
      ) : (
        <h3 className="mt-6 text-[1.0625rem] font-semibold">{block.text}</h3>
      )
    case "paragraph":
      return (
        <p className="mt-3">
          <InlineText inline={block.inline} />
        </p>
      )
    case "list":
      return (
        <ul className="mt-3 list-disc space-y-1 pl-5">
          {block.items.map((item, i) => (
            <li key={i}>
              <InlineText inline={item} />
            </li>
          ))}
        </ul>
      )
    case "quote":
      return (
        <blockquote className="mt-4 border-l-[3px] border-tint pl-4 text-neutral-600 italic dark:text-neutral-300">
          <InlineText inline={block.inline} />
        </blockquote>
      )
    case "image": {
      const className = "mt-5 h-auto w-full rounded-lg shadow-[0_0_0_0.5px_rgb(0_0_0/0.12),0_2px_8px_rgb(0_0_0/0.08)]"
      // Image syntax pointing at a video file plays it instead
      if (/\.(mp4|webm)$/i.test(block.src))
        return <video src={block.src} aria-label={block.alt} controls muted playsInline preload="metadata" className={className} />
      return (
        <Image
          src={block.src}
          alt={block.alt}
          width={1600}
          height={1000}
          sizes="(min-width: 768px) 680px, 100vw"
          className={className}
        />
      )
    }
    case "code":
      return (
        <pre className="mt-4 overflow-x-auto rounded-lg bg-black/[0.04] p-3 font-mono text-[0.8125rem] dark:bg-white/[0.06]">
          {block.text}
        </pre>
      )
    case "colors":
      return (
        <ul className="mt-4 space-y-2 rounded-lg bg-black/[0.04] p-3 text-[0.8125rem] dark:bg-white/[0.06]">
          {block.rows.map((row, i) => (
            <li key={i} className="flex items-center gap-3">
              <span className="flex shrink-0 gap-1">
                {row.swatches.map((hex) => (
                  <span
                    key={hex}
                    aria-hidden
                    style={{ backgroundColor: hex }}
                    className="size-5 rounded-full shadow-[inset_0_0_0_0.5px_rgb(0_0_0/0.2)]"
                  />
                ))}
              </span>
              <span>
                {row.label && <span className="font-semibold">{row.label}: </span>}
                {row.text}
              </span>
            </li>
          ))}
        </ul>
      )
    case "rule":
      return <hr className="mt-8 border-black/10 dark:border-white/10" />
  }
}

function InlineText({ inline }: { inline: Inline[] }) {
  return inline.map((part, i) => {
    switch (part.type) {
      case "text":
        return <React.Fragment key={i}>{part.text}</React.Fragment>
      case "strong":
        return <strong key={i}>{part.text}</strong>
      case "em":
        return <em key={i}>{part.text}</em>
      case "code":
        return (
          <code key={i} className="rounded bg-black/[0.05] px-1 font-mono text-[0.85em] dark:bg-white/[0.08]">
            {part.text}
          </code>
        )
      case "link":
        return (
          <a key={i} href={part.href} target="_blank" rel="noopener" className="text-tint underline-offset-2 hover:underline">
            {part.text}
          </a>
        )
    }
  })
}

export { BlockView, ReadMe }

import type * as React from "react"

import { TechStack } from "@/components/apps/tech-stack"
import { BlockView } from "@/components/case-study/read-me"
import education from "@/content/resume/education.md"
import experience from "@/content/resume/experience.md"
import interests from "@/content/resume/interests.md"
import { parseMarkdown } from "@/lib/markdown"

// The Resume folder's documents beside Resume.pdf: what a recruiter would look up on LinkedIn, written out.
// Each opens in its own window, keyed by `id` like an app's
const RESUME_DOCS: { id: string; name: string; view: React.ReactNode }[] = [
  { id: "resume:experience", name: "Experience", view: <ResumeDoc name="Experience" md={experience} /> },
  { id: "resume:tech-stack", name: "Tech Stack", view: <TechStack /> },
  { id: "resume:interests", name: "Interests", view: <ResumeDoc name="Interests" md={interests} /> },
  { id: "resume:education", name: "Education", view: <ResumeDoc name="Education" md={education} /> },
]

function ResumeDoc({ name, md }: { name: string; md: string }) {
  return (
    <article className="mx-auto max-w-[680px] px-10 pt-8 pb-16 text-[0.9375rem] leading-relaxed">
      <h1 className="text-[1.75rem] leading-tight font-bold">{name}</h1>
      {parseMarkdown(md).map((block, i) => (
        <BlockView key={i} block={block} />
      ))}
    </article>
  )
}

export { RESUME_DOCS }

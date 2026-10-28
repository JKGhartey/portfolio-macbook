import Image from "next/image"

import { cn } from "@/lib/utils"

// The Resume folder's Tech Stack: logos, not a list, so the stack reads at a glance. Logos are Simple Icons
// (public/tech/, CC0; Playwright's is its own) on tiles that go dark with the window; the black logos turn white there.
// The everyday apps use the Mac's own icons, as the Dock draws them
type Tool = { name: string; logo: string; app?: true; black?: boolean }

const BLACK = new Set(["github", "nextdotjs", "prisma", "radixui", "shadcnui", "vercel"])
const logo = (name: string, slug: string): Tool => ({ name, logo: `/tech/${slug}.svg`, black: BLACK.has(slug) })
const app = (name: string): Tool => ({ name, logo: `/icons/${name}.png`, app: true })

const GROUPS: { title: string; tools: Tool[] }[] = [
  {
    title: "Frontend",
    tools: [
      logo("React", "react"),
      logo("TypeScript", "typescript"),
      logo("Next.js", "nextdotjs"),
      logo("JavaScript", "javascript"),
      logo("HTML5", "html5"),
      logo("CSS", "css"),
      logo("Tailwind CSS", "tailwindcss"),
      logo("shadcn/ui", "shadcnui"),
      logo("Radix", "radixui"),
      logo("Chakra UI", "chakraui"),
      logo("Framer Motion", "framer"),
      logo("Redux", "redux"),
    ],
  },
  {
    title: "Backend & data",
    tools: [
      logo("Node.js", "nodedotjs"),
      logo("Prisma", "prisma"),
      logo("Python", "python"),
      logo("Flask", "flask"),
      logo("PostgreSQL", "postgresql"),
      logo("MongoDB", "mongodb"),
    ],
  },
  {
    title: "Testing & delivery",
    tools: [
      logo("Jest", "jest"),
      logo("Testing Library", "testinglibrary"),
      logo("Playwright", "playwright"),
      logo("GitHub", "github"),
      logo("GitHub Actions", "githubactions"),
      logo("Vercel", "vercel"),
    ],
  },
  {
    title: "Every day",
    tools: [app("Cursor"), app("Figma"), app("Notion"), app("Claude"), app("ChatGPT"), logo("Jira", "jira")],
  },
]

// What has no logo, or doesn't need one. Groups hold six logos so each fills the window's rows at its opening size
const PRACTICES = ["Design systems", "Figma-to-code", "Accessibility", "Responsive design", "REST APIs", "JWT & OAuth", "Git", "Code review"]

function TechStack() {
  return (
    <article className="mx-auto max-w-[680px] px-10 pt-8 pb-16 text-[0.9375rem] leading-relaxed">
      <h1 className="text-[1.75rem] leading-tight font-bold">Tech Stack</h1>
      <p className="mt-3">My favourite stack is Next.js, Tailwind CSS and shadcn/ui, in TypeScript. Here&apos;s the rest of what I work with.</p>
      {GROUPS.map((group) => (
        <section key={group.title}>
          <h2 className="mt-8 text-[1.0625rem] font-semibold">{group.title}</h2>
          <ul className="mt-3 grid grid-cols-[repeat(auto-fill,minmax(88px,1fr))] gap-y-4">
            {group.tools.map((tool) => (
              <li key={tool.name} className="flex flex-col items-center gap-1.5 text-center">
                {tool.app ? (
                  <Image src={tool.logo} alt="" width={56} height={56} className="size-14" />
                ) : (
                  <span className="grid size-14 place-items-center rounded-[22%] bg-white shadow-[0_0_0_0.5px_rgb(0_0_0/0.12),0_1px_3px_rgb(0_0_0/0.12)] dark:bg-white/[0.08] dark:shadow-[inset_0_0_0_0.5px_rgb(255_255_255/0.1)]">
                    <Image src={tool.logo} alt="" width={30} height={30} unoptimized className={cn("size-[30px]", tool.black && "dark:invert")} />
                  </span>
                )}
                <span className="text-[0.75rem] leading-tight">{tool.name}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
      <h2 className="mt-8 text-[1.0625rem] font-semibold">Practices</h2>
      <ul className="mt-3 flex flex-wrap gap-2">
        {PRACTICES.map((p) => (
          <li key={p} className="rounded-full bg-black/[0.05] px-3 py-1 text-[0.8125rem] dark:bg-white/[0.08]">
            {p}
          </li>
        ))}
      </ul>
    </article>
  )
}

export { TechStack }

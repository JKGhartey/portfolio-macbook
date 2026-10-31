import { CASE_FOLDERS, SIDE_PROJECTS } from "@/lib/case-studies"

// Every project is a folder (lib/case-studies.ts). `href` is what Share hands out
type Item = { name: string; kind: "case" | "side"; tags: string[]; href?: string; comment?: string; slug: string }

const ITEMS: Item[] = [
  ...CASE_FOLDERS.map((s): Item => ({
    name: s.name,
    kind: "case",
    tags: s.tags,
    href: `https://jeromeghartey.vercel.app/work/${s.slug}`,
    comment: s.comment,
    slug: s.slug,
  })),
  ...SIDE_PROJECTS.map((p): Item => ({ name: p.name, kind: "side", tags: p.tags, href: p.site?.url, comment: p.comment, slug: p.slug })),
]

// What Share / Copy Link hands out when no project is selected
const PORTFOLIO_URL = "https://jeromeghartey.vercel.app"

const SECTIONS = [
  { kind: "case", title: "Case Studies", noun: "Case Study" },
  { kind: "side", title: "Side Projects", noun: "Folder" },
] as const

// macOS Finder's tags: color names in Finder's order. Light values are Apple's system colors; dark values were
// sampled from a Tahoe Finder screenshot. Each color quietly stands for one of the owner's tech tags (hover hint)
const TAG_COLORS = [
  { color: "Red", tech: "Next.js", dot: "bg-[#FF3B30] dark:bg-[#FF695E]" },
  { color: "Orange", tech: "E-commerce", dot: "bg-[#FF9500] dark:bg-[#FFC12C]" },
  { color: "Yellow", tech: "Landing Page", dot: "bg-[#FFCC00] dark:bg-[#FFF62A]" },
  { color: "Green", tech: "B2B SaaS", dot: "bg-[#28CD41] dark:bg-[#59FE71]" },
  { color: "Blue", tech: "React", dot: "bg-[#007AFF] dark:bg-[#2DA7FF]" },
  { color: "Purple", tech: "TypeScript", dot: "bg-[#AF52DE] dark:bg-[#E37CFF]" },
  { color: "Grey", tech: "FinTech", dot: "bg-[#8E8E93] dark:bg-[#B7B7BC]" },
]

const tagsOf = (item: Item) => TAG_COLORS.filter((t) => item.tags.includes(t.tech))

type View = "icons" | "list" | "gallery"

// Finder's Group By options that fit this data (no dates or sizes on projects)
const GROUPINGS = [
  { id: "none", label: "None" },
  { id: "name", label: "Name" },
  { id: "kind", label: "Kind" },
  { id: "tags", label: "Tags" },
] as const
type Grouping = (typeof GROUPINGS)[number]["id"]

type Group = { key: string; title: string | null; dot?: string; items: Item[]; showAll?: string }

function groupItems(items: Item[], grouping: Grouping): Group[] {
  const groups: Group[] = (() => {
    switch (grouping) {
      case "none":
        return [{ key: "all", title: null, items }]
      case "name": {
        // One group per first letter, alphabetical, like Finder's "Name" grouping
        const sorted = [...items].sort((a, b) => a.name.localeCompare(b.name))
        const letters = [...new Set(sorted.map((i) => i.name[0].toUpperCase()))]
        return letters.map((l) => ({ key: l, title: l, items: sorted.filter((i) => i.name[0].toUpperCase() === l) }))
      }
      case "kind":
        return SECTIONS.map((s) => ({ key: s.kind, title: s.title, items: items.filter((i) => i.kind === s.kind), showAll: s.kind }))
      case "tags":
        // Each project sits under its first tag in Finder's color order, like Finder's "Tags" grouping
        return [
          ...TAG_COLORS.map((t) => ({
            key: t.color,
            title: t.color,
            dot: t.dot,
            items: items.filter((i) => tagsOf(i)[0]?.color === t.color),
          })),
          { key: "untagged", title: "No Tags", items: items.filter((i) => tagsOf(i).length === 0) },
        ]
    }
  })()
  return groups.filter((g) => g.items.length > 0)
}

export {
  groupItems,
  GROUPINGS,
  ITEMS,
  PORTFOLIO_URL,
  SECTIONS,
  TAG_COLORS,
  tagsOf,
  type Group,
  type Grouping,
  type Item,
  type View,
}

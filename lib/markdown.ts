// Just enough Markdown for the case-study write-ups (content/case-studies/*.md): headings, paragraphs, lists, quotes,
// images, rules, code fences and the ```colors palette fence. Anything else stays visible as paragraph text.
// Trade-off: hand-rolled for a fixed subset; swap for a real parser if the write-ups need tables or nesting

type Inline =
  | { type: "text"; text: string }
  | { type: "strong" | "em" | "code"; text: string }
  | { type: "link"; text: string; href: string }
type ColorRow = { label: string; text: string; swatches: string[] }
type Block =
  | { type: "heading"; level: 2 | 3; text: string; id: string }
  | { type: "paragraph"; inline: Inline[] }
  | { type: "list"; items: Inline[][] }
  | { type: "quote"; inline: Inline[] }
  | { type: "image"; src: string; alt: string }
  | { type: "code"; text: string }
  | { type: "colors"; rows: ColorRow[] }
  | { type: "rule" }

// `code`, **strong**, [link](href), _em_ and *em*. Underscores and stars only count at word boundaries, so
// snake_case and URLs stay as they are
const INLINE =
  /`([^`]+)`|\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)|(?<![\w/.:])_([^_\s](?:[^_]*[^_\s])?)_(?!\w)|(?<![\w*])\*([^*\s](?:[^*]*[^*\s])?)\*(?![\w*])/g

function parseInline(text: string): Inline[] {
  const out: Inline[] = []
  let last = 0
  for (const m of text.matchAll(INLINE)) {
    if (m.index > last) {
      out.push({ type: "text", text: text.slice(last, m.index) })
    }
    const [, code, strong, linkText, href, em1, em2] = m
    if (code !== undefined) {
      out.push({ type: "code", text: code })
    } else if (strong !== undefined) {
      out.push({ type: "strong", text: strong })
    } else if (linkText !== undefined) {
      out.push({ type: "link", text: linkText, href })
    } else {
      out.push({ type: "em", text: em1 ?? em2 })
    }
    last = m.index + m[0].length
  }
  if (last < text.length) {
    out.push({ type: "text", text: text.slice(last) })
  }
  return out
}

const slugify = (text: string) =>
  text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")

const colorRow = (line: string): ColorRow => {
  const at = line.indexOf(":")
  const text = at < 0 ? line : line.slice(at + 1).trim()
  return {
    label: at < 0 ? "" : line.slice(0, at).trim(),
    text,
    swatches: text.match(/#[0-9a-f]{3,8}\b/gi) ?? [],
  }
}

function parseMarkdown(md: string): Block[] {
  const lines = md.split("\n")
  const blocks: Block[] = []
  const ids = new Map<string, number>()
  let i = 0

  // Consecutive lines that pass `test`, from the current one
  const take = (test: (line: string) => boolean) => {
    const run: string[] = []
    while (i < lines.length && test(lines[i])) {
      run.push(lines[i++])
    }
    return run
  }

  while (i < lines.length) {
    const line = lines[i]
    const trimmed = line.trim()

    if (!trimmed) {
      i++
    } else if (trimmed.startsWith("```")) {
      const lang = trimmed.slice(3).trim()
      i++
      const body = take((l) => !l.trim().startsWith("```"))
      i++ // the closing fence
      blocks.push(
        lang === "colors"
          ? { type: "colors", rows: body.filter((l) => l.trim()).map(colorRow) }
          : { type: "code", text: body.join("\n") }
      )
    } else if (/^#{2,3} /.test(trimmed)) {
      const level = trimmed.startsWith("### ") ? 3 : 2
      const text = trimmed.replace(/^#+ /, "")
      const base = slugify(text)
      const n = (ids.get(base) ?? 0) + 1
      ids.set(base, n)
      blocks.push({ type: "heading", level, text, id: n > 1 ? `${base}-${n}` : base })
      i++
    } else if (trimmed === "---") {
      blocks.push({ type: "rule" })
      i++
    } else if (/^!\[[^\]]*\]\([^)]+\)$/.test(trimmed)) {
      const [, alt, src] = trimmed.match(/^!\[([^\]]*)\]\(([^)]+)\)$/)!
      blocks.push({ type: "image", src, alt })
      i++
    } else if (/^[-*] /.test(trimmed)) {
      const items = take((l) => /^\s*[-*] /.test(l))
      blocks.push({ type: "list", items: items.map((l) => parseInline(l.trim().slice(2))) })
    } else if (trimmed.startsWith(">")) {
      const quote = take((l) => l.trim().startsWith(">"))
      const text = quote.map((l) => l.trim().replace(/^>\s?/, "")).join(" ").trim()
      blocks.push({ type: "quote", inline: parseInline(text) })
    } else {
      const para = take((l) => !!l.trim() && !l.trim().startsWith("```") && !/^#{2,3} /.test(l.trim()))
      blocks.push({ type: "paragraph", inline: parseInline(para.map((l) => l.trim()).join(" ")) })
    }
  }
  return blocks
}

const outline = (blocks: Block[]) =>
  blocks.flatMap((b) => (b.type === "heading" && b.level === 2 ? [{ id: b.id, text: b.text }] : []))

const readingMinutes = (md: string) => Math.max(1, Math.ceil(md.split(/\s+/).filter(Boolean).length / 200))

export { outline, parseInline, parseMarkdown, readingMinutes, type Block, type ColorRow, type Inline }

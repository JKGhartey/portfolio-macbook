// Run: pnpm test
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"

import { outline, parseInline, parseMarkdown, readingMinutes } from "./markdown.ts"

test("blocks from the subset the write-ups use", () => {
  const md =
    "## The Problem\n\nSome **bold** and _soft_ text.\n\n- one\n- two\n\n> quoted\n> more\n\n![Alt](/x.png)\n\n---\n\n```colors\nPrimary: #10B981 / #059669\nFonts: Geist\n```\n\n```\nconst a = 1\n```"
  const blocks = parseMarkdown(md)
  assert.deepEqual(
    blocks.map((b) => b.type),
    ["heading", "paragraph", "list", "quote", "image", "rule", "colors", "code"]
  )
  const colors = blocks.find((b) => b.type === "colors")
  assert.deepEqual(colors.rows[0], {
    label: "Primary",
    text: "#10B981 / #059669",
    swatches: ["#10B981", "#059669"],
  })
  assert.deepEqual(colors.rows[1].swatches, [])
  assert.deepEqual(blocks.find((b) => b.type === "quote").inline, [
    { type: "text", text: "quoted more" },
  ])
  assert.deepEqual(blocks.find((b) => b.type === "code"), { type: "code", text: "const a = 1" })
})

test("inline: bold, italics, code, links", () =>
  assert.deepEqual(parseInline("a **b** _c_ `d` [e](https://f.com)"), [
    { type: "text", text: "a " },
    { type: "strong", text: "b" },
    { type: "text", text: " " },
    { type: "em", text: "c" },
    { type: "text", text: " " },
    { type: "code", text: "d" },
    { type: "text", text: " " },
    { type: "link", text: "e", href: "https://f.com" },
  ]))

test("underscores inside words, URLs and code are not italics", () => {
  const types = (s) => parseInline(s).map((i) => i.type)
  assert.ok(!types("snake_case_name here").includes("em"))
  assert.ok(!types("see https://a_b.com/x_y").includes("em"))
  assert.deepEqual(parseInline("`ui_lib/`"), [{ type: "code", text: "ui_lib/" }])
})

test("unknown syntax falls back to paragraph text, never dropped", () => {
  const blocks = parseMarkdown("| a | b |\n|---|---|\n\n1. first\n\n<div>x</div>")
  assert.ok(blocks.every((b) => b.type === "paragraph"))
  assert.match(JSON.stringify(blocks), /first/)
  assert.match(JSON.stringify(blocks), /<div>x<\/div>/)
})

test("outline lists ## headings with unique ids", () => {
  const blocks = parseMarkdown("## Intro\n\n### Sub\n\n## Intro")
  assert.deepEqual(outline(blocks), [
    { id: "intro", text: "Intro" },
    { id: "intro-2", text: "Intro" },
  ])
})

test("real write-ups parse, and reading time is plausible", () => {
  for (const file of ["case-studies/papermap", "case-studies/renmo-client", "case-studies/renmo-super-admin", "projects/beyondh1b", "case-studies/balliq"]) {
    const md = readFileSync(`content/${file}.md`, "utf8")
    assert.ok(outline(parseMarkdown(md)).length >= 4, file)
    const min = readingMinutes(md)
    assert.ok(min >= 4 && min <= 12, `${file}: ${min}`)
  }
})

// Run: pnpm test
import assert from "node:assert/strict"
import { test } from "node:test"

import { sourceTree, tokens } from "./source-tree.ts"

test("sourceTree nests files into folders by path, in arrival order", () => {
  const root = sourceTree([
    { path: "lib/a.ts", text: "" },
    { path: "lib/deep/b.ts", text: "" },
    { path: "package.json", text: "" },
  ])
  assert.deepEqual(root.files.map((f) => f.path), ["package.json"])
  assert.deepEqual(root.folders.map((f) => f.name), ["lib"])
  assert.deepEqual(root.folders[0].files.map((f) => f.path), ["lib/a.ts"])
  assert.deepEqual(root.folders[0].folders[0].files.map((f) => f.path), ["lib/deep/b.ts"])
})

test("tokens colour each kind and join back into the line", () => {
  const line = 'const n = Math.max(2, "x") // done'
  const runs = tokens(line)
  assert.equal(runs.map((r) => r.text).join(""), line)
  const kind = (text) => runs.find((r) => r.text === text)?.kind
  assert.equal(kind("const"), "keyword")
  assert.equal(kind("Math"), "name")
  assert.equal(kind("max"), "call")
  assert.equal(kind("2"), "number")
  assert.equal(kind('"x"'), "string")
  assert.equal(kind("// done"), "comment")
})

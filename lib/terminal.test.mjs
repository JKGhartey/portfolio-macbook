// Run: pnpm test
import assert from "node:assert/strict"
import { test } from "node:test"

import { run } from "./terminal.ts"

const me = {
  name: "Ada",
  role: "Engineer",
  location: "London",
  bio: "Writes programs.",
  email: "ada@example.com",
  links: [{ label: "GitHub", url: "https://github.com/ada" }],
  skills: { Frontend: "React", Testing: "Jest" },
  experience: [{ role: "Lead", company: "Engines", period: "2024 – now" }],
  projects: [{ name: "Engine", title: "Computes", url: "https://engine.dev" }, { name: "Notes", title: "Internal" }],
}

test("commands ignore case and surrounding space; blank prints nothing", () => {
  assert.deepEqual(run("  WHOAMI ", me), ["Ada · Engineer, London", "", "Writes programs."])
  assert.deepEqual(run("   ", me), [])
  assert.equal(run("clear", me), "clear")
})

test("two-column output lines up", () => {
  assert.deepEqual(run("skills", me), ["Frontend  React", "Testing   Jest"])
  assert.deepEqual(run("contact", me), ["email   ada@example.com", "github  https://github.com/ada"])
})

test("projects without a site print no URL line", () => {
  assert.deepEqual(run("projects", me), ["Engine", "  Computes", "  https://engine.dev", "Notes", "  Internal"])
})

test("help lists every command; unknown ones point to it", () => {
  for (const command of ["whoami", "skills", "experience", "projects", "contact", "clear"]) {
    assert.ok(run("help", me).some((line) => line.startsWith(command)), command)
  }
  assert.deepEqual(run("rm -rf /", me), ["zsh: command not found: rm", "Type `help` to see what's here."])
})

// Run: pnpm test
import assert from "node:assert/strict"
import { test } from "node:test"

import { PROFILE, vcard, whatsappLink } from "./profile.ts"

test("whatsappLink keeps only the digits wa.me accepts", () => {
  assert.equal(whatsappLink("+233 20 521 2244"), "https://wa.me/233205212244")
})

test("vcard is a CRLF vCard 3.0 with the name split family;given", () => {
  const card = vcard("Jerome Ghartey", "Frontend Engineer")
  const lines = card.split("\r\n")
  assert.equal(lines[0], "BEGIN:VCARD")
  assert.equal(lines.at(-1), "END:VCARD")
  assert.ok(lines.includes("N:Ghartey;Jerome;;;"))
  assert.ok(lines.includes(`EMAIL;TYPE=INTERNET:${PROFILE.email}`))
  assert.ok(lines.includes("ADR;TYPE=WORK:;;;Accra;;;Ghana"))
  assert.equal(lines.some((l) => l.startsWith("TEL")), Boolean(PROFILE.phone))
})

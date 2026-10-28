// Run: pnpm test
import assert from "node:assert/strict"
import { test } from "node:test"

import { fromSearch } from "./reading.ts"

test("fromSearch takes the first Apple Books match, with its art at 400px and a clean store link", () => {
  assert.deepEqual(
    fromSearch({
      results: [
        {
          artworkUrl100: "https://is1-ssl.mzstatic.com/image/thumb/x/9780465072996.jpg/100x100bb.jpg",
          trackViewUrl: "https://books.apple.com/us/book/the-design-of-everyday-things/id1209990641?uo=4",
        },
        { artworkUrl100: "other", trackViewUrl: "other" },
      ],
    }),
    {
      cover: "https://is1-ssl.mzstatic.com/image/thumb/x/9780465072996.jpg/400x400bb.jpg",
      url: "https://books.apple.com/us/book/the-design-of-everyday-things/id1209990641",
    }
  )
})

test("fromSearch has no cover or link when Apple Books doesn't carry the book", () => {
  assert.deepEqual(fromSearch({ results: [] }), { cover: null, url: null })
})

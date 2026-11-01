"use client"

import * as React from "react"

// Leaves a shell's server HTML un-hydrated until its media query matches. Both shells are in the HTML (the server
// can't tell a phone from a Mac), and hydrating the hidden one cost a phone about 2s of main thread. While the query
// doesn't match, Gate suspends: React keeps the server HTML as it is (CSS hides it) and hydrates it once the query
// matches, e.g. a desktop browser window narrowed below 1024px
const waiting = new Map<string, Promise<void>>()

function matched(query: string) {
  let promise = waiting.get(query)
  if (!promise) {
    promise = new Promise((resolve) => {
      const list = matchMedia(query)
      const check = () => {
        if (list.matches) {
          list.removeEventListener("change", check)
          resolve()
        }
      }
      list.addEventListener("change", check)
      check()
    })
    waiting.set(query, promise)
  }
  return promise
}

function Gate({ query, children }: { query: string; children: React.ReactNode }) {
  // The server renders everything; the browser waits for the query, once (a resolved promise doesn't suspend again)
  if (typeof window !== "undefined" && !matchMedia(query).matches) {
    React.use(matched(query))
  }
  return children
}

function HydrateWhen({ query, children }: { query: string; children: React.ReactNode }) {
  return (
    <React.Suspense fallback={null}>
      <Gate query={query}>{children}</Gate>
    </React.Suspense>
  )
}

export { HydrateWhen }

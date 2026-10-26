import * as React from "react"
import { CircleX, Search } from "lucide-react"

import { CapsuleButton } from "@/components/macos/capsule"
import type { FinderState } from "@/components/macos/use-finder"

// The toolbar's search: a button until clicked, then a field. Escape clears and closes it; so does leaving it empty
function SearchField({ state }: { state: FinderState }) {
  const { searching, query, setQuery, setSearching, findRequest } = state
  const searchRef = React.useRef<HTMLInputElement>(null)

  // Find focuses the search field and selects what's in it, like Finder's ⌘F
  React.useEffect(() => {
    if (findRequest) {
      searchRef.current?.focus()
      searchRef.current?.select()
    }
  }, [findRequest])

  if (!searching) {
    return <CapsuleButton label="Search" icon={Search} onClick={() => setSearching(true)} />
  }
  return (
    <label className="flex h-8 items-center gap-1.5 pr-1 pl-2.5">
      <Search aria-hidden className="size-4 shrink-0 text-neutral-500" strokeWidth={1.75} />
      <input
        ref={searchRef}
        autoFocus
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            setQuery("")
            setSearching(false)
          }
        }}
        onBlur={() => !query && setSearching(false)}
        placeholder="Search"
        aria-label="Search projects"
        className="w-36 bg-transparent text-[0.8125rem] outline-none placeholder:text-neutral-500"
      />
      {query && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => setQuery("")}
          className="rounded-full text-neutral-400 outline-none focus-visible:ring-2 focus-visible:ring-primary/60"
        >
          <CircleX className="size-4" strokeWidth={1.75} />
        </button>
      )}
    </label>
  )
}

export { SearchField }

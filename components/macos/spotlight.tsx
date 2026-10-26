"use client"

import * as React from "react"
import Image from "next/image"
import { Dialog } from "@base-ui/react/dialog"
import { Mic } from "lucide-react"

import { launchFromDock } from "@/components/macos/dock"
import { isShortcut } from "@/lib/shortcut"
import { apps, type App } from "@/lib/apps"
import { cn } from "@/lib/utils"

// The scope glyphs, drawn after Tahoe's: crossed-stick A, tabbed folder, stacked layers, two pages
function Glyph({ d, ...props }: React.SVGProps<SVGSVGElement> & { d: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d={d} />
    </svg>
  )
}

const AppsGlyph = (props: React.SVGProps<SVGSVGElement>) => (
  <Glyph
    d="M12.9 6.5 7.5 15.5M6.7 18.6l-.8 1M11.2 6.5l1 1.7M14.4 11l3.9 7.8M4.75 15.9h8.5M17 15.9h2.5"
    {...props}
    strokeWidth={2}
  />
)
const FolderGlyph = (props: React.SVGProps<SVGSVGElement>) => (
  <Glyph
    d="M4 17.2V7.8A1.8 1.8 0 0 1 5.8 6h2.3a1.4 1.4 0 0 1 1 .45l1.1 1.1a.7.7 0 0 0 .5.2h7.5A1.8 1.8 0 0 1 20 9.55v7.65a1.8 1.8 0 0 1-1.8 1.8H5.8A1.8 1.8 0 0 1 4 17.2ZM6 9.9h12"
    {...props}
  />
)
const LayersGlyph = (props: React.SVGProps<SVGSVGElement>) => (
  <Glyph
    d="M11.1 3.6a1.8 1.8 0 0 1 1.8 0l6.3 3.6a.9.9 0 0 1 0 1.6l-6.3 3.6a1.8 1.8 0 0 1-1.8 0L4.8 8.8a.9.9 0 0 1 0-1.6ZM7.2 11.6l-2.4 1.4a.9.9 0 0 0 0 1.6l6.3 3.6a1.8 1.8 0 0 0 1.8 0l6.3-3.6a.9.9 0 0 0 0-1.6l-2.4-1.4"
    {...props}
  />
)
const PagesGlyph = (props: React.SVGProps<SVGSVGElement>) => (
  <Glyph
    d="M9 7V4.5A1.5 1.5 0 0 1 10.5 3H15l4 4v9.5a1.5 1.5 0 0 1-1.5 1.5H15M15 3v4h4M5 8.5A1.5 1.5 0 0 1 6.5 7H11l4 4v8.5a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 5 19.5ZM11 7v4h4"
    {...props}
  />
)

// macOS Tahoe's Spotlight: a glass capsule, with its four scopes (⌘1–⌘4) listed below until you type
const SCOPES = [
  { id: "apps", label: "Applications", icon: AppsGlyph },
  { id: "files", label: "Files", icon: FolderGlyph },
  { id: "actions", label: "Actions", icon: LayersGlyph },
  { id: "clipboard", label: "Clipboard", icon: PagesGlyph },
]

// App Store categories, in the order the Applications chips show them
const CATEGORIES: Record<string, string[]> = {
  "Developer Tools": ["terminal", "cursor", "postman"],
  Utilities: ["projects", "about", "settings", "links", "chrome", "dia", "aside", "iphone-mirroring"],
  Social: ["contact", "messages", "discord"],
  "Productivity & Finance": [
    "notes",
    "reminders",
    "calendar",
    "notion",
    "notion-calendar",
    "obsidian",
    "claude",
    "chatgpt",
    "assistant",
  ],
  "Graphics & Design": ["figma"],
  Entertainment: ["spotify"],
}

// The Applications view's suggestion row: where a visitor to this portfolio most likely wants to go
const SUGGESTED = ["projects", "about", "contact", "notes", "settings"]

// Résumé and Trash sit after the Dock divider; they're a document and a folder, not applications
const APPLICATIONS = apps
  .filter((app) => !app.trailing)
  .sort((a, b) => a.title.localeCompare(b.title))

// Tahoe marks the highlighted row with a soft grey pill, not the accent colour
const HIGHLIGHT = "bg-black/[0.06] dark:bg-white/[0.08]"

// The query's text box and the copy under it must wrap identically, so they share every text style
const FIELD =
  "col-start-1 row-start-1 text-[1.625rem]/8 whitespace-pre-wrap [overflow-wrap:anywhere]"

const GLASS =
  "bg-white/80 backdrop-blur-2xl backdrop-saturate-150 shadow-2xl ring-1 ring-black/5 dark:bg-black/80 dark:ring-white/10"

// ponytail: only apps are searchable; Files, Actions and Clipboard open empty until projects, actions and a
// clipboard history exist to search
function Spotlight({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const [query, setQuery] = React.useState("")
  const [scope, setScope] = React.useState<string | null>(null)
  const [category, setCategory] = React.useState<string | null>(null)
  // -1: nothing highlighted until you type or press an arrow
  const [active, setActive] = React.useState(-1)
  const inputRef = React.useRef<HTMLTextAreaElement>(null)
  const q = query.trim().toLowerCase()
  const current = SCOPES.find((s) => s.id === scope)
  const browsing = scope === "apps" && !q && !category
  // Nothing typed and no scope: the panel lists the scopes, and the arrows step through them
  const idle = !current && !q
  const results =
    scope === "apps"
      ? APPLICATIONS.filter(
          (app) =>
            app.title.toLowerCase().includes(q) &&
            (!category || CATEGORIES[category].includes(app.id))
        )
      : scope === null && q
        ? apps.filter((app) => app.title.toLowerCase().includes(q))
        : []

  function launch(id: string) {
    onOpenChange(false)
    launchFromDock(id) // exactly a Dock click: opens the app's window, or bounces its icon
  }

  function pick(next: string | null) {
    setScope(next)
    setCategory(null)
    setActive(-1)
    inputRef.current?.focus()
  }

  const rows = idle ? SCOPES.length : results.length
  const activeId = (idle ? SCOPES : results)[active]?.id
  const top = idle ? undefined : results[active]
  // Tahoe finishes the word in the field when the highlighted hit starts with what you typed: "spot|ify — Open"
  const completion =
    top && query && top.title.toLowerCase().startsWith(query.toLowerCase())
      ? top.title.slice(query.length)
      : null
  // Nothing matches: Enter hands the query to the assistant ("Ask Me", the Dock's Siri)
  const ask = !current && !!q && results.length === 0

  return (
    <Dialog.Root
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next)
        setQuery("")
        setScope(null)
        setCategory(null)
        setActive(-1)
      }}
    >
      <Dialog.Portal>
        <Dialog.Popup
          initialFocus={inputRef}
          aria-label="Spotlight"
          className="fixed top-[16vh] left-1/2 z-50 w-[600px] max-w-[calc(100vw-32px)] -translate-x-1/2 text-foreground transition-[opacity,scale] duration-150 outline-none data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:data-starting-style:scale-100"
        >
          {/* One line is a 72px pill; more lines keep the 36px corners */}
          <div
            className={cn(
              "flex items-start gap-3.5 rounded-[36px] py-5 pr-8",
              current ? "pl-6" : "pl-10",
              GLASS
            )}
          >
            {current && (
              // Tahoe shows the scope's glyph at the field's start; clicking it goes back to all of Spotlight
              <button
                type="button"
                aria-label={`Leave ${current.label}`}
                onClick={() => pick(null)}
                className="-mx-1 flex h-8 shrink-0 items-center rounded-full px-1 text-neutral-500 outline-none focus-visible:ring-2 focus-visible:ring-selection/60"
              >
                <current.icon
                  aria-hidden
                  className="size-7"
                  strokeWidth={1.75}
                />
              </button>
            )}
            {/* A long query wraps and the capsule grows. The text box sits over a copy of the query that sets
                the height and carries the grey "— Open" / "— Ask Me" after it, so the suffix wraps along */}
            <div className="grid min-w-0 flex-1">
              <div aria-hidden className={cn(FIELD, "pointer-events-none")}>
                <span className="invisible">{query}</span>
                {completion !== null ? (
                  <span className="rounded-md bg-black/10 box-decoration-clone dark:bg-white/15">
                    {completion}
                    <span className="text-neutral-500"> — Open</span>
                  </span>
                ) : (
                  ask && <span className="text-neutral-500"> — Ask Me</span>
                )}
              </div>
              <textarea
                ref={inputRef}
                value={query}
                onChange={(event) => {
                  const next = event.target.value.replace(/\n/g, " ")
                  setQuery(next)
                  setActive(next.trim() ? 0 : -1)
                }}
                onKeyDown={(event) => {
                  const step = { ArrowDown: 1, ArrowUp: -1 }[event.key]
                  const n = SCOPES.findIndex((_, i) =>
                    isShortcut(event, String(i + 1))
                  )
                  if (n !== -1) {
                    event.preventDefault()
                    pick(scope === SCOPES[n].id ? null : SCOPES[n].id)
                  } else if (event.key === "Backspace" && !query && scope) {
                    pick(null) // Backspace in an empty field leaves the scope, as in Tahoe
                  } else if (step && rows) {
                    event.preventDefault()
                    setActive(
                      (i) =>
                        (Math.max(i, step > 0 ? -1 : 0) + step + rows) % rows
                    )
                  } else if (event.key === "Enter") {
                    event.preventDefault() // the field wraps, but a query is one line
                    if (idle && SCOPES[active]) pick(SCOPES[active].id)
                    else if (results[active]) launch(results[active].id)
                    else if (ask) launch("assistant")
                  }
                }}
                placeholder={current?.label ?? "Search or Ask"}
                aria-label={
                  current ? `Search ${current.label}` : "Spotlight Search"
                }
                role="combobox"
                aria-expanded={rows > 0}
                aria-controls="spotlight-results"
                aria-activedescendant={activeId && `spotlight-${activeId}`}
                rows={1}
                className={cn(
                  FIELD,
                  "resize-none overflow-hidden bg-transparent outline-none placeholder:text-neutral-500"
                )}
              />
            </div>
            <div className="flex h-8 shrink-0 items-center">
              {top ? (
                <AppIcon app={top} size={32} />
              ) : (
                !ask && (
                  // ponytail: decorative; there's no dictation to hand the voice to
                  <Mic
                    aria-hidden
                    className="size-6 text-neutral-500"
                    strokeWidth={1.5}
                  />
                )
              )}
            </div>
          </div>
          {ask && (
            // Nothing matched: Tahoe offers the full results in Finder; here that's Projects
            <button
              type="button"
              onClick={() => launch("projects")}
              className={cn(
                "mx-auto mt-3 flex h-11 items-center gap-2.5 rounded-full px-4 text-[0.9375rem] outline-none focus-visible:ring-2 focus-visible:ring-selection/60 dark:bg-[rgb(20_20_20/0.88)]",
                GLASS
              )}
            >
              <Image src="/icons/Finder.png" alt="" width={26} height={26} />
              Show Results
            </button>
          )}
          {idle && (
            <ul
              id="spotlight-results"
              role="listbox"
              aria-label="Search scopes"
              className={cn(
                GLASS,
                "mt-3 rounded-[32px] px-6 py-3 dark:bg-[rgb(20_20_20/0.88)]"
              )}
            >
              {SCOPES.map((s, i) => (
                <li
                  key={s.id}
                  id={`spotlight-${s.id}`}
                  role="option"
                  aria-selected={i === active}
                  onPointerMove={() => setActive(i)}
                  onClick={() => pick(s.id)}
                  className={cn(
                    "flex h-14 cursor-default items-center gap-7 rounded-[14px] px-3.5 text-[1.125rem]",
                    i === active && HIGHLIGHT
                  )}
                >
                  <s.icon
                    aria-hidden
                    className="size-[26px] shrink-0"
                    strokeWidth={1.5}
                  />
                  <span className="flex-1">{s.label}</span>
                  <kbd className="font-sans text-neutral-400 dark:text-neutral-600">
                    ⌘{i + 1}
                  </kbd>
                </li>
              ))}
            </ul>
          )}
          {(results.length > 0 || current) && (
            <div
              className={cn(
                GLASS,
                "mt-3 overflow-hidden rounded-[32px] dark:bg-[rgb(20_20_20/0.88)]"
              )}
            >
              {scope === "apps" && (
                <div className="flex [scrollbar-width:none] gap-2 overflow-x-auto px-5 pt-5">
                  {Object.keys(CATEGORIES).map((name) => (
                    <button
                      key={name}
                      type="button"
                      aria-pressed={category === name}
                      onClick={() => {
                        setCategory(category === name ? null : name)
                        setActive(-1)
                      }}
                      className={cn(
                        "h-7 shrink-0 rounded-[9px] px-2.5 text-[0.9375rem] whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-selection/60",
                        category === name
                          ? "bg-black/15 text-foreground dark:bg-white/25"
                          : "bg-black/5 text-neutral-500 dark:bg-white/10 dark:text-neutral-400"
                      )}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              )}
              {!current && (
                // The chip row under a typed query: here, every app the query didn't match, one click away
                <div className="flex [scrollbar-width:none] gap-2 overflow-x-auto px-5 pt-4">
                  {APPLICATIONS.filter((app) => !results.includes(app)).map(
                    (app) => (
                      <button
                        key={app.id}
                        type="button"
                        onClick={() => launch(app.id)}
                        className="h-8 shrink-0 rounded-full bg-black/5 px-3 text-[0.9375rem] whitespace-nowrap text-neutral-500 outline-none hover:bg-black/10 focus-visible:ring-2 focus-visible:ring-selection/60 dark:bg-white/10 dark:text-neutral-400 dark:hover:bg-white/15"
                      >
                        {app.title}
                      </button>
                    )
                  )}
                </div>
              )}
              <div className="max-h-[52vh] overflow-y-auto px-2 pt-3 pb-2">
                {browsing && (
                  <div className="mx-3 grid grid-cols-5 border-b border-black/10 pt-2 pb-4 dark:border-white/15">
                    {SUGGESTED.map((id) => {
                      const app = apps.find((a) => a.id === id)
                      return (
                        app && (
                          <button
                            key={id}
                            type="button"
                            onClick={() => launch(id)}
                            className="flex min-w-0 flex-col items-center gap-2 rounded-[14px] px-1 py-1.5 text-[0.8125rem] outline-none hover:bg-black/5 focus-visible:ring-2 focus-visible:ring-selection/60 dark:hover:bg-white/10"
                          >
                            <AppIcon app={app} size={60} />
                            <span className="w-full truncate text-center">
                              {app.title}
                            </span>
                          </button>
                        )
                      )
                    })}
                  </div>
                )}
                {results.length === 0 ? (
                  <p className="py-8 text-center text-[0.9375rem] text-neutral-500">
                    No Results
                  </p>
                ) : (
                  <ul
                    id="spotlight-results"
                    role="listbox"
                    aria-label="Applications"
                    className="pt-1.5"
                  >
                    {results.map((app, i) => (
                      <li
                        key={app.id}
                        id={`spotlight-${app.id}`}
                        role="option"
                        aria-selected={i === active}
                        onPointerMove={() => setActive(i)}
                        onClick={() => launch(app.id)}
                        className={cn(
                          "flex h-[62px] cursor-default items-center gap-5 rounded-[20px] px-5 text-[1.125rem]",
                          i === active && HIGHLIGHT
                        )}
                      >
                        <AppIcon app={app} size={36} />
                        <span className="truncate">{app.title}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

function AppIcon({ app, size }: { app: App; size: number }) {
  return app.image ? (
    <Image
      src={app.image}
      alt=""
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className="shrink-0 object-cover object-top"
    />
  ) : (
    <app.icon
      aria-hidden
      style={{ width: size * 0.8, height: size * 0.8 }}
      className="shrink-0"
    />
  )
}

export { Spotlight }

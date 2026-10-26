import { apps } from "@/lib/apps"
import { cn } from "@/lib/utils"

import { AppIcon } from "./app-icon"
import { APPLICATIONS, CATEGORIES, GLASS, HIGHLIGHT, SUGGESTED } from "./catalog"
import type { SpotlightState } from "./use-spotlight"

// The hits under the capsule. Applications adds its category chips and, before anything is typed, a suggestion row;
// a typed query adds a chip for every app it didn't match
function ResultsPanel({ s }: { s: SpotlightState }) {
  const { scope, category, current, browsing, results, active } = s
  return (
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
              onClick={() => s.chooseCategory(name)}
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
                onClick={() => s.launch(app.id)}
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
                    onClick={() => s.launch(id)}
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
                onPointerMove={() => s.setActive(i)}
                onClick={() => s.launch(app.id)}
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
  )
}

export { ResultsPanel }

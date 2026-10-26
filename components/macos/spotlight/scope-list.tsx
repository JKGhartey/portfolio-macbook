import { cn } from "@/lib/utils"

import { GLASS, HIGHLIGHT, SCOPES } from "./catalog"
import type { SpotlightState } from "./use-spotlight"

// Nothing typed and no scope yet: the four scopes, with their ⌘ shortcuts
function ScopeList({ s }: { s: SpotlightState }) {
  return (
    <ul
      id="spotlight-results"
      role="listbox"
      aria-label="Search scopes"
      className={cn(
        GLASS,
        "mt-3 rounded-[32px] px-6 py-3 dark:bg-[rgb(20_20_20/0.88)]"
      )}
    >
      {SCOPES.map((scope, i) => (
        <li
          key={scope.id}
          id={`spotlight-${scope.id}`}
          role="option"
          aria-selected={i === s.active}
          onPointerMove={() => s.setActive(i)}
          onClick={() => s.pick(scope.id)}
          className={cn(
            "flex h-14 cursor-default items-center gap-7 rounded-[14px] px-3.5 text-[1.125rem]",
            i === s.active && HIGHLIGHT
          )}
        >
          <scope.icon
            aria-hidden
            className="size-[26px] shrink-0"
            strokeWidth={1.5}
          />
          <span className="flex-1">{scope.label}</span>
          <kbd className="font-sans text-neutral-400 dark:text-neutral-600">
            ⌘{i + 1}
          </kbd>
        </li>
      ))}
    </ul>
  )
}

export { ScopeList }

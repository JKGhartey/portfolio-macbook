@AGENTS.md

## Keep components modular

One file, one job. A component file renders one thing; it doesn't also own every behaviour around it.

- **Split along real seams.** When a file mixes concerns (e.g. `components/macos/window.tsx`: drag, resize edges,
  zoom/full screen, traffic lights), each concern goes in its own file. Cap files at 400 lines: a file that would
  pass it gets split along its seams first. Under the cap, a file with one clear job is fine as it is.
- **Follow the patterns already here:**
  - A feature with several parts becomes a folder with an `index.ts`, like `components/macos/settings/`.
  - Stateful behaviour moves into a `use-*.ts` hook beside its component, like `components/macos/use-finder.ts`.
  - Pure logic (maths, parsing, state transitions) goes in `lib/*.ts` with a `lib/*.test.mjs` next to it, like
    `lib/genie.ts`.
  - Sub-components used by only one parent can stay in the parent's file while they're small. They move out once
    they grow their own state or logic.
- **Don't over-split.** No one-line files, no wrapper components that only pass props through, no barrel files for a
  single export. A split should make each file easier to read on its own.
- **When you touch a file that's already too big,** don't add to the pile. Extract the part you're changing first, or
  flag the split to me if it's out of scope.

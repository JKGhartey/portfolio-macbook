This site is one page with two operating systems. On a laptop it's a Mac desktop. On a phone or tablet it's an iOS home screen. Same URL, same content, completely different interaction model.

## Deciding which one

`deviceFor` in `lib/ios.ts` is three lines:

- A precise pointer on a screen at least 1024px wide gets the Mac.
- Otherwise the **shorter** side decides: 600px or more is an iPad, anything less is an iPhone.

Using the shorter side means an iPad stays an iPad when you rotate it, and a phone in landscape doesn't suddenly become a tablet. Checking the pointer as well as the width means a big tablet held sideways, wider than 1024px, still gets the touch shell, where nothing depends on hover.

## The server doesn't know

The server can't measure the screen, so it renders neither shell. The device comes from `useSyncExternalStore` with a server snapshot of `null`. The first paint is just the wallpaper, and the browser picks the shell before anything interactive appears. The alternative is guessing from the user agent and fixing it after hydration. That flashes the wrong OS, and it gets iPads wrong.

## Sharing without coupling

Content lives in shell-agnostic components (`components/apps/`). The Mac puts them in a draggable window, and iOS puts them in a full-screen view that zooms out of its icon. About, Resume, Contact, Notes and Terminal don't know which one they're in.

The widgets are the one place where the same thing renders twice: down the left of the desktop, and in a column or on a page on iOS. They're server components streamed in behind `Suspense`, so the weather forecast is fetched once and shared by both.

## What it cost

Two shells means every feature gets built twice in its interaction layer. Dock vs home screen, Spotlight vs Search, windows vs app views. I kept that manageable with one rule: logic lives in `lib/` as pure functions with tests (page snapping, pagination, dock order, genie geometry), and components only wire it up.

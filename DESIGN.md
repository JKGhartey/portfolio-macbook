# DESIGN.md — portfolio-macbook

A personal portfolio that **is an operating system**: a macOS-style desktop on laptops/desktops, an iPadOS home screen on tablets, and an iOS home screen on phones. Every portfolio section is an "app". The goal is not a screenshot-perfect clone. It should feel fluid and physical the way Apple's software does: instant response, interruptible springs, translucent materials, symmetric motion.

**Visual style: macOS 26 Tahoe** (and its iOS 26 counterpart on phones), Apple's "Liquid Glass" generation. When a detail is unspecified here, match how Tahoe does it, not older macOS versions:
- Rounder window corners (16px).
- Full-height translucent sidebars with pill-shaped selection.
- Toolbars that float over content, made of grouped capsule buttons, with large bold titles.
- Content that scrolls under a soft blurred edge instead of a hairline divider.

The Sonoma wallpaper is a deliberate exception, chosen by the owner (§10).

Source of truth for motion and material rules: the `apple-design` skill (`~/.claude/skills/apple-design/SKILL.md`). This doc applies those rules to this project.

---

## 1. Principles (in priority order)

1. **Content first, OS second.** A recruiter must reach projects, résumé and contact in **≤ 2 interactions** from load. The OS chrome makes those sections more fun to reach. It must never get in the way of reaching them.
2. **Familiar, then delightful.** Use patterns people already know: traffic lights top-left, Dock at the bottom, swipe up to go home. Don't invent new gestures.
3. **Every motion is a spring, and every spring is interruptible.** No input is ever locked out during a transition.
4. **Inspired by Apple, not copied from it.** Use original icons, an original wallpaper and our own wording. Don't use Apple logos, SF Symbols assets or Apple's wallpapers (see §10).
5. **Accessible by default.** Reduced motion, reduced transparency and keyboard navigation are part of the design itself.

---

## 2. Shell selection — which OS renders

One route (`/`), three shells. Pick the shell by **input capability**, not just width (`deviceFor` in `lib/ios.ts`):

| Condition | Shell |
| --- | --- |
| `(pointer: fine) and (min-width: 1024px)` | **macOS** (desktop, windows, dock) |
| otherwise, shorter screen side ≥ 600px | **iPadOS** (`components/ios/`, widget column + 6-column grid, split-view apps) |
| everything else | **iOS** (`components/ios/`, 4-column grid, pushed screens) |

- macOS is decided in CSS (`macos:` variant). iPhone vs iPad is decided in JS after hydration (`HomeScreen` renders nothing on the server); "shorter side" keeps each device on its shell when rotated.
- Both shells read the **same app registry** (`lib/apps.ts`): id, title, icon, accent color, content component. Content components don't know which shell is rendering them.

Deep links: `/?app=projects` (or `/projects` later if SEO needs it) opens that app on load in either shell.

---

## 3. App registry — portfolio sections as apps

| App | Portfolio content | macOS presentation | iOS presentation |
| --- | --- | --- | --- |
| **About** | Bio, photo, short intro | "About This Mac"-style compact window, opens on first load | First app on the home screen |
| **Projects** | Case-study folders (Read Me, Screenshots/, Team/, site link) and side projects (site link, plus a short Read Me from `content/projects/<slug>.md` and Screenshots/ when they have them) | Finder-style window: sidebar + icons / list / gallery; files open in their own windows, sites as tabs in one browser window | Files app: folders push, files open full screen |
| **Résumé** | Experience, PDF download | Preview-style document window | Full-screen scroll view + share/download button |
| **Contact** | Email, socials, form | Mail-style compose window | Messages-style thread / sheet |
| **Terminal** | Skills/stack as CLI output (easter egg) | Terminal window, typeable (`help`, `skills`, `whoami`) | Hidden from the Dock; shown on the 2nd home page |
| **Safari** | Links: GitHub, LinkedIn, blog | Opens real links in a new tab | Same |
| **iPhone Mirroring** | BalliQ, the Flutter app from its case study | A phone with BalliQ's real screens to swipe through (arrows, dots or trackpad; `components/apps/iphone-mirroring`) and App Store / Google Play buttons. The live app's web build is ~200MB, too heavy to embed | Not on the home screen |
| **Messages** | The guided tour's banners come from it | No window: clicking it replays the tour (`replay` in `lib/tour.ts`), even after Later | Not on the home screen |

Content is TBD. Fill it in `content/` (MDX or TS objects). Keep copy out of components.

---

## 4. Design tokens

Map these onto the existing shadcn CSS variables in `app/globals.css`, overriding the values. Don't create a parallel token system. Add the extra tokens below (`--material-*`, `--shadow-window`, `--spring-*`) next to them.

### 4.1 Color

Use Apple's system palette (light / dark). Accent defaults to blue.

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| `--primary` (accent) | `#007AFF` | `#0A84FF` | Links, focus, selected |
| `--background` | wallpaper | wallpaper | Desktop/home bg is the wallpaper, not a flat color |
| `--card` (window bg) | `#FFFFFF` | `#1E1E1E` | Window content area |
| `--foreground` (label) | `rgba(0,0,0,.85)` | `rgba(255,255,255,.85)` | Primary text |
| `--muted-foreground` (secondaryLabel) | `rgba(0,0,0,.5)` | `rgba(255,255,255,.55)` | Secondary text |
| `--border` (separator) | `rgba(0,0,0,.1)` | `rgba(255,255,255,.1)` | Hairlines |
| `--destructive` | `#FF3B30` | `#FF453A` | Close light, errors |
| traffic: close / min / zoom | `#FF5F57` / `#FEBC2E` / `#28C840` | same | Window controls only |
| system green / orange / purple / pink / teal | `#34C759` `#FF9500` `#AF52DE` `#FF2D55` `#30B0C7` | dark variants +~8% lightness | App icon accents, tags |

- Dark mode follows the system (`next-themes`, `attribute="class"`). The menu bar / Control Center also has a manual toggle. **Ease the theme change** (≈300ms cross-fade on `background-color`/`color`), never an instant flash.
- The wallpaper has a light and a dark variant: macOS Sonoma (see §10), on every shell (phones get the centre crop). A gradient base shows while it loads, and as Settings ▸ Wallpaper ▸ Gradient.

### 4.2 Materials (translucency)

| Token | Value | Used by |
| --- | --- | --- |
| `--material-bar` | `rgba(246,246,246,.7)` / dark `rgba(30,30,30,.6)` + `blur(30px) saturate(180%)` | macOS menu bar, iOS status-bar area |
| `--material-dock` | `rgba(255,255,255,.25)` / dark `rgba(40,40,40,.35)` + `blur(24px) saturate(180%)` | Dock |
| `--material-sidebar` | `rgba(236,236,236,.8)` / dark `rgba(40,40,40,.75)` + `blur(40px)` | Finder sidebar (heavier = structural) |
| `--material-popover` | `rgba(250,250,250,.8)` / dark `rgba(44,44,44,.8)` + `blur(20px)` | Menus, Spotlight, Control Center tiles |
| `--material-sheet` | `rgba(255,255,255,.92)` / dark `rgba(28,28,30,.92)` + `blur(20px)` | iOS sheets |

Rules:
- **Never stack a light translucent layer on another light translucent layer.** Popovers over a sidebar use the solid `--card`.
- Translucent surfaces get a 0.5px inner top highlight (`inset 0 0.5px 0 rgba(255,255,255,.5)`) and a 0.5px outer hairline (`0 0 0 0.5px rgba(0,0,0,.15)`).
- Text on materials: secondary text is never flat gray. Use label colors at the opacities above, one weight step heavier.
- `@media (prefers-reduced-transparency: reduce)`: materials become solid `--card` with no blur.
- `@media (prefers-contrast: more)`: solid backgrounds and a 1px `--foreground`/30% border.

### 4.3 Typography

- **Font stack:** `-apple-system, BlinkMacSystemFont, "SF Pro Text", system-ui, var(--font-sans) /* Inter */, sans-serif`. Apple devices get SF with optical sizing. Everyone else gets Inter (already loaded in `app/layout.tsx`). **Drop Nunito Sans**: it doesn't belong in this aesthetic. Headings use the same stack, and weight does the work.
- Mono: Geist Mono (already loaded) for Terminal and code.
- Sizes in `rem` so user text-size settings scale the layout.

| Role | Size / line-height | Weight | Tracking |
| --- | --- | --- | --- |
| Large title (iOS app header) | 2.125rem / 1.2 | 700 | -0.022em |
| Title 1 (section hero) | 1.75rem / 1.2 | 700 | -0.02em |
| Title 2 | 1.375rem / 1.25 | 600 | -0.015em |
| Headline | 1.0625rem / 1.3 | 600 | -0.01em |
| Body | 1rem (iOS 1.0625rem) / 1.5 | 400 | 0 |
| Callout / window title | 0.8125rem / 1.35 | 600 | 0 |
| Footnote / menu item | 0.8125rem / 1.35 | 400 | 0 |
| Caption (icon labels) | 0.6875rem / 1.2 | 500 | +0.01em |

Tracking is negative for large text and slightly positive for tiny text. Never apply one global `letter-spacing`.

### 4.4 Radius, spacing, shadow

- **Radius:** window `16px` (Tahoe), toolbar buttons are full capsules, popover/menu `10px`, Dock `22px`, iOS app icon `22.37%` (squircle approximation: use `border-radius` + `corner-shape: squircle` where supported), iOS sheet top `16px`, buttons `6px` (macOS) / `12px` (iOS) / pill for capsule buttons.
- **Spacing:** 4px base grid (`0.25rem`). macOS window padding 20px. iOS horizontal margin 16px (20px on ≥ 390px wide).
- **Shadows** (bigger surface = thicker):
  - Window (focused): `0 22px 70px 4px rgba(0,0,0,.56), 0 0 0 0.5px rgba(0,0,0,.3)` (dark) / softer in light mode.
  - Window (unfocused): half the spread and opacity.
  - Popover/menu: `0 10px 30px rgba(0,0,0,.25)`.
  - Dock: `0 10px 30px rgba(0,0,0,.2)`.

---

## 5. Motion system

**Library:** add `motion` (Motion for React). It's not installed yet. All gesture-driven motion goes through its springs. CSS transitions are allowed only for hover/active color changes and the theme fade.

### 5.1 Spring tokens

Expressed as Motion's `{ type: "spring", bounce, visualDuration }`. These map to Apple's damping ratio and response.

| Token | bounce | visualDuration | Apple equiv. | Use |
| --- | --- | --- | --- | --- |
| `spring.default` | 0 | 0.35 | damping 1.0, response 0.35 | Window open/close, menus, focus changes |
| `spring.snappy` | 0 | 0.25 | damping 1.0, response 0.25 | Menu bar dropdowns, Spotlight, toggles |
| `spring.move` | 0 | 0.4 | damping 1.0, response 0.4 | Window snap/reposition, Dock reorder |
| `spring.momentum` | 0.2 | 0.35 | damping 0.8, response 0.35 | **Only after a flick:** sheet release, home-swipe, page swipe |

Bounce appears **only** when the user's gesture carried momentum. Something that opens from a click never overshoots.

### 5.2 Rules (from the apple-design skill)

- **Feedback on pointer-down.** Icons dim (`brightness(0.7)`) on press, Dock icons depress, buttons scale to `0.97` instantly.
- **1:1 tracking** for window drags, sheet drags and home-indicator swipes. Use Pointer Events + `setPointerCapture` and respect the grab offset.
- **Interruptible everywhere.** Clicking a closing window's Dock icon reverses the close from its current position. Grabbing a dismissing sheet catches it.
- **Velocity handoff:** pass the release velocity into the spring (`velocity` option).
- **Momentum projection** for sheets, home swipe and page swipes: `projected = current + (v/1000) * 0.998 / (1 - 0.998)`, then snap to the nearest detent from the *projected* point. Decide commit vs cancel by **velocity sign** first, position second.
- **Rubber-band** at bounds (windows dragged above the menu bar, sheets pulled past full height, home-screen pages past the last page): `(x * d * 0.55) / (d + 0.55 * |x|)`.
- **Spatial symmetry:** windows open *from* their Dock icon and minimize *back into* it. iOS apps zoom from their icon and return to it. Menus scale from their trigger (`transform-origin` = trigger edge).
- **Materialize:** glass surfaces animate `scale` + `opacity` + `backdrop-filter` blur together on enter/exit.
- Animate only `transform`, `opacity` and `filter`. Never animate `width`/`height`/`top`/`left`.

### 5.3 Reduced motion

`prefers-reduced-motion: reduce` →
- Window open/close, app launch and sheets become **150ms opacity cross-fades**. No zoom, slide or bounce.
- Dock magnification is off (icons still highlight on hover).
- Gestures still work, but they finish with a fade instead of a spring.
- The wallpaper never animates, whether reduced motion is on or not.

---

## 6. macOS shell

```
┌──────────────────────────────────────────────────────────────┐
│ jg Projects File Edit View Go Window Help  wifi ⌕ ⊜ Mon 9:41 │ ← menu bar 34px, transparent
│                                                              │
│      ┌● ● ●──────── Projects ───────────────┐                │
│      │ Sidebar │  ▢  ▢  ▢                  │   ▤ Résumé.pdf │ ← desktop icons (right column)
│      │         │  ▢  ▢  ▢                  │   ▤ Projects   │
│      └─────────┴───────────────────────────┘                │
│                                                              │
│          ╭─────────────────────────────────────╮             │
│          │  ◉   ◉   ◉   ◉   ◉   │  ◉   🗑     │             │ ← Dock, --material-dock
│          ╰─────────────────────────────────────╯             │
└──────────────────────────────────────────────────────────────┘
```

### Menu bar
Implemented in `components/macos/menu-bar.tsx` (design: `docs/superpowers/specs/2026-10-26-menu-bar-design.md`). Real macOS is the spec.
- **Look (owner's decision, 2026-10-26, from a Tahoe screenshot):** 34px tall, full width, **transparent** (no material). White 13px system text with a soft shadow, the same in both themes because the wallpaper behind it is the same. macOS shell only.
- **Left:** the owner's **j g monogram** (`jg-mark.tsx`, never the Apple logo), then the active app's name in bold, then its menus. The j g menu has About This Portfolio (a draggable "About This Mac"-style panel: name, role, built-with), Sleep (black until a click or key), Restart… (mark, then reload) and Shut Down… (black with a dim mark; a click or key starts it up with no reload). A waking press never clicks what's underneath.
- **The bar follows the active app.** Menus are data (`lib/menus.ts`). Projects' menus (`projects-menus.ts`) are laid out like Finder's but say **Projects** (§10). Items with a real action work and stay in sync with the window's toolbar through `useFinder()`. Items macOS has that mean nothing here are greyed. Only Projects opens windows today, so it's always the active app.
- **Help** is a search over the active app's menus, as on macOS (typing filters items; picking runs one), then Contact (opens the Contact app via the Dock).
- **Menus** open on pointer-down. Once one is open, hovering the others switches instantly. Arrows, Return and Esc work (Base UI `Menubar`). The open title gets a translucent pill. Rows look like the Finder toolbar menus: 24px, `#0a63d6` highlight, greyed at 40%, a check column where items are checkable, shortcuts dimmed on the right.
- **Shortcuts:** shown on every item, but only ⌘F (Projects search, while its window is open) and ⌘K (Spotlight) are bound, never while typing. ⌘[ / ⌘] stay browser Back/Forward, and ⌘W/⌘N/⌘M/⌘1–9 belong to the browser.
- **Right:** Battery (the visitor's real level where the browser shares it, else full), Wi‑Fi (static), Control Center, Siri (opens Spotlight; there is no separate ⌕), and the clock. The clock is in the visitor's own locale (`lib/menu-clock.ts`: "Mon Oct 26  3:13 PM" / "Mon 26 Oct  15:13"), rendered client-only and updated on the minute.
- **Control Center** for now holds only Appearance (Light / Dark / Auto). **Spotlight** for now finds apps only, and opening one is exactly a Dock click. Both full versions are follow-ups.

### Windows (Tahoe style)
- Implemented in `components/macos/window.tsx` (frame, traffic lights, drag, animations). `components/macos/desktop.tsx` owns the window list (back-to-front z-order, each Projects window with its own Finder state from `use-finder.ts`), feeds the Dock's `running` dots and menus, and points the menu bar at the front window. Any number of Projects windows; new ones cascade 22px down-right.
- 16px radius. No title bar strip: the traffic lights (12px, 8px gap, 20px from the top-left) sit over the app's sidebar, and the app's floating toolbar is the drag region (`data-window-drag`). Glyphs (×, −, ⤢) appear on hover of the **group**. The window paints no background, so a translucent sidebar shows the desktop through it.
- **Open:** grows out of the app's Dock icon (`[data-dock-id]`) with `spring.default`. **Minimize:** macOS's Genie (`lib/genie.ts`): the window is frozen into 24 cloned strips, each projected (`matrix3d`) onto a trapezoid that follows two S-curves into the Dock icon. Restore plays it backwards, and a Dock click mid-minimize reverses it. Shift-click minimize is slow motion (5s). **Close:** quick shrink to 0.96 and fade, in place (~180ms). Reduced motion: 150ms fades. **Green light, like macOS:** a click (or ⌃⌘F) enters **Full Screen**: the window springs (`spring.move`) to fill the whole screen with square corners, Minimize greys out, and `<html data-fullscreen>` tucks the menu bar and Dock past their screen edges. Pointing at the top or bottom edge slides them back (the menu bar frosted, so it reads over the window). Click again, or ⌃⌘F, to go back to where the window was. **Option-click** (or double-clicking the toolbar) **zooms**: fills the space between the 34px menu bar and the Dock; dragging or resizing a zoomed window makes it an ordinary window again.
- The Dock only bounces an icon on launch, not when its app is already running (a click then just restores or raises it), as on macOS.
- Drag by the title bar with 1:1 tracking. Rubber-band against the menu bar. Windows can partially leave the viewport but must keep ≥ 40px of title bar visible.
- Resizable from edges/corners (min 640×300, so Finder's toolbar still fits); the top edge stops at the menu bar. Any click raises the window, and unfocused windows grey their traffic lights until hovered.
- **Hide** (Dock menu, ⌘H item) hides an app's windows instantly; a Dock click brings them back. **Show All Windows** (App Exposé, `lib/expose.ts`) dims the desktop, tiles the app's open windows and lines its minimized ones up above the Dock; click one (or Enter) to pick it, Esc or the backdrop to leave.
- Double-click the title bar = zoom.
- On first load, open **About** centered and slightly above middle so the visitor isn't greeted by an empty desktop.

### Dock
- Centered, 4px above the bottom, 48px slots with the icon tile at 84% of the slot (macOS icon grid). Dark mode: near-black glass `rgb(22 22 24 / .72)` with a 1px inner light edge and 0.5px outer dark hairline. Light mode: white glass.
- Running apps show a 4px dot under the tile. Red badges (`#FF3B30`, 18px) mark unread items, such as Contact.
- A vertical divider separates apps from the trailing section (Résumé document, Trash), as on macOS.
- **Magnification:** icons near the cursor scale up to 1.6× using a cosine falloff over ~3 icons. Size runs through a very fast critically damped spring (`visualDuration: 0.12`), so it tracks the pointer with no visible lag and settles smoothly when the cursor leaves. Off under reduced motion. Icons animate `width`/`height`, not `scale`, so neighbours get pushed apart. This is the one deliberate exception to the transform-only rule.
- Click: icon bounces once (`spring.momentum`, the only "unprompted" bounce, because it signals launch) and the window opens from the icon. No icon is a dead end: Links with no sites open opens on its **Start Page** (`components/case-study/start-page.tsx`): the case studies' live sites as Favourites, each with Read the story, then the side projects and an Email me line. Sites open as new tabs beside it, + opens it again, and on the phone a site or story pushes over it. Trash opens Finder on the Bin (an open Bin window comes forward).
- Tooltip label above the hovered icon, `--material-popover`.
- **Rearranging:** drag an app icon to reorder (motion `Reorder`; neighbours slide aside with `spring.move`, instantly under reduced motion). A drag never launches the app. Résumé and Trash stay fixed after the divider. ⌥← / ⌥→ moves the focused app, announced via a live region. The order is saved in the visitor's own browser (`lib/dock-order.ts`, localStorage), never sent anywhere. Right-click empty Dock space → **Reset Dock** restores the default apps and order (disabled while already default).
- **App menus:** right-click (or the context-menu key on) an icon opens its menu above it, like macOS: the app's windows (✓ front, ◆ minimized), then for Projects: New Finder Window, Find…, recent folders (alphabetical) and the greyed New Smart Folder / Go to Folder… / Connect to Server…; then Options ▸ (Remove from Dock, or ✓ Keep in Dock while running; Finder and Trash are permanent), then Show All Windows / Hide (/ Quit for apps other than Finder) or Open. Removed apps are remembered in the browser (`dock-removed`) and leave with a puff; `launchFromDock` still opens them. The server renders the default order, so a saved order replaces it on hydration without animating.

### Widgets
- **Name card** (`components/macos/profile-widget.tsx`): first in the column, a medium widget (364×170). Avatar, name (the page's `h1`), role and city, the one-line pitch (`PROFILE.pitch`), and a **See my best work** button. The test it's built for: after 5 seconds a visitor can say who this is, what he does and where to click. The button fires a window event (`OPEN_WORK`): the Desktop opens the Renmo Read Me as the tour does, and the phone and tablet open Files on it, growing out of the button, with Case Studies › Renmo › Renmo, end to end underneath for Back. On the iPhone the card is the first tile (`widget:profile`); on the iPad it heads the side column.
- **Weather** (`components/macos/weather-widget.tsx`): macOS medium widget (364×170, 22px radius), fixed top-left. Left side: the visitor's city and current temperature. Right side: condition icon, condition and H/L. Bottom row: "Now" (the current reading) plus the next 5 hours, in the location's own timezone.
- Location comes from Vercel's `x-vercel-ip-*` request headers, so there's no permission prompt. Coordinates are rounded to 2 decimals (~1km) so nearby visitors share a cached forecast. Falls back to Adenta locally or when the location is missing or invalid.
- Data from Open-Meteo (no key, cached 15 min, 3s timeout). The `title` attribute carries the "Weather data by Open-Meteo.com" credit its license requires. °F for US visitors, °C elsewhere.
- Background follows conditions: blue for clear or partly cloudy days, grey for overcast, rain, fog or snow, navy at night. It doesn't change with the site theme, matching Apple.
- The widget streams in behind `<Suspense>`, and if the fetch fails it simply doesn't appear. Desktop shell only for now.

- **Clock** (`components/macos/clock-widget.tsx`): medium widget, one analog face for Accra (`Africa/Accra`, the owner) beside its digital time and how far it is from the visitor's ("2 hours behind you", or "Same time as you" in Ghana). Four faces used to sit here; "Local" just repeated Accra for visitors in Ghana.
  - The face is dark between 6pm and 6am, with an orange second hand (hidden under reduced motion).
  - Wall-clock math is `clockIn` and `apart` in `lib/time.ts` (tests: `pnpm test`).
  - Renders in the browser only, using `useSyncExternalStore` with a null server snapshot. Follows the site theme.
- **Spotify Now Playing** (`components/macos/spotify-widget.tsx`): medium widget below the clock. The album art sits on the left with the title and artist on the right, over a blurred copy of the art. A green "Now Playing" label with bouncing bars (still under reduced motion) shows while a track plays, and the whole card links to the track on Spotify.
  - Podcasts: a playing episode shows its art, the episode as the title and the show underneath, labelled "Listening to". Paused, it stays up as "Last Listened" while Spotify still reports it. Spotify's history has no episodes, so once Spotify drops it the card falls back to the last song.
  - When nothing is playing (paused, a podcast, an ad, or nothing loaded) it keeps the last song, under a grey "Last Played" label with no bars. It falls back to the paused track, then to recently played. A neutral "Not Playing" card shows only when there's no history or Spotify was down on first load.
  - Fetched on the server (`getTrack` in `lib/spotify.ts`), so credentials never reach the browser. The access token is minted from a refresh token and cached per server instance. Spotify calls are cached for 10s with a 3s timeout.
  - The page streams the first track in. After that the widget polls `GET /api/spotify` every 10s while the tab is visible, and straight away when it comes back (`use-now-playing.ts`). A failed poll keeps what's showing.
  - Without credentials the widget isn't rendered at all (`spotifyConnected` in `app/page.tsx`), on the desktop or the home screens: a card that could only ever say "Not Playing" reads as broken.
  - Album art comes from `i.scdn.co`, which is allowed in `next.config.ts`.
  - **Setup (one time):**
    1. Create an app at developer.spotify.com/dashboard. Add `http://127.0.0.1:3000/callback` as a redirect URI (nothing needs to serve it).
    2. Open `https://accounts.spotify.com/authorize?client_id=<ID>&response_type=code&redirect_uri=http%3A%2F%2F127.0.0.1%3A3000%2Fcallback&scope=user-read-currently-playing%20user-read-recently-played` and approve. Copy the `code` from the URL you land on.
    3. Exchange the code for a refresh token: `curl -u <ID>:<SECRET> -d grant_type=authorization_code -d code=<CODE> -d redirect_uri=http://127.0.0.1:3000/callback https://accounts.spotify.com/api/token`.
    4. Put `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET` and `SPOTIFY_REFRESH_TOKEN` in `.env.local`, and add them on Vercel.
    - Refresh tokens expire after 180 days (the current one around 2027-04-26). After that the widget says "Not Playing" until steps 2 to 4 are run again.
- **Small widgets** (`squares` in `app/page.tsx`): two half-width cards side by side under Spotify (`smallWidget` in `reading-widget.tsx`, each 50% minus half the 16px gap). On the iPhone they share one widget tile (`widget:squares`); on the iPad they join the side column. A card that renders nothing leaves the other at half width, not stretched.
  - **Reading** (`reading-widget.tsx`, `lib/reading.ts`): the book's cover over a blurred copy, "Reading", then title and author. The book is set by hand in `lib/reading.ts` (Apple Books shares nothing); Jerome tells Claude when he starts a new one. Cover and store link come from the iTunes Search API (ebooks), cached for a day; no match shows a book icon and no link. Covers come from `*.mzstatic.com`, allowed in `next.config.ts`.
  - **Duolingo** (`duolingo-widget.tsx`, `lib/duolingo.ts`): modelled on Duolingo's own iOS widget. Sky gradient (`#5490e3` → `#94baea`) and pale text (`#e0ebfa`), both sampled from the real widget; Duolingo's rounded streak flame (with a drop cut out) and the streak centred, a nudge line, and Duo peeking from the bottom right. Duo (`public/widgets/duo.png`) is cut from a screenshot of Jerome's own Duolingo widget with the sky keyed out; Duolingo publishes no downloadable artwork. The nudge reads "Early lesson?" before noon Accra time, "Lesson time?" after, and "Done for today" once the streak's `endDate` is today. Read from Duolingo's public profile endpoint (unofficial, no login), cached for 15 minutes. If it fails the card is left out. Links to the profile.
- Widgets live in one fixed column (`top-12 left-6`, 16px gap) in `app/page.tsx`, capped above the Dock. The full column needs a screen ~1034px tall; on a shorter one the widgets that would reach the Dock wrap into a second column, where windows (About, on load) may cover them. That's fine: they're personality, not the main focus.

### Finder (the Projects app; mock, `components/macos/finder.tsx`)
- 880×520, modelled on Tahoe Finder.
- **Sidebar** (200px, `--material-sidebar`):
  - "Recents" at the top.
  - **Favourites:** Case Studies, Side Projects, Résumé.
  - **Locations:** Jerome's MacBook, Bin.
  - **Tags:** exactly as Finder shows them. Color names in Finder's order (Red, Orange, Yellow, Green, Blue, Purple, Grey), then "All Tags…" with Finder's glyph: two heavily overlapping rings, the left one in front, with the back ring masked so only its right arc shows. Dark dot colors were sampled from a Tahoe screenshot; light mode uses Apple's system colors.
    - Each color quietly maps to one of the owner's tech tags, shown as a hover hint and to screen readers: Red Next.js, Orange E-commerce, Yellow Landing Page, Green B2B SaaS, Blue React, Purple TypeScript, Grey FinTech. Clicking a tag filters to those projects.
    - Tags are not drawn on the folders themselves.
  - Locations and "All Tags…" icons are grey; Favourites and Recents are accent blue.
  - Above the sidebar items, a blurred, masked scroll edge lets items fade out under the traffic lights.
- **Toolbar** floating over the content: a back/forward capsule, then the place name as a 17px bold title, then capsules on the right. Content scrolls under a blurred, masked edge. Every control works:
  - **‹ ›:** browser-style history of visited places; each button is disabled at the end of the stack.
  - **View** (icon reflects the current view): menu with as Icons / as List. List view has Finder's striped rows, blue selection, and sticky Name/Kind column headers.
  - **Group by:** menu with None (one flat group), Name (first-letter groups, A–Z), Kind (Case Studies / Side Projects with Show All, the default) or Tags (each project under its first tag in Finder's color order; group headers show the color dot). Date isn't offered because only the case studies have years.
  - **Share:** menu headed by what's being shared (the selected project, or "This Portfolio"). Copy Link writes to the clipboard and flashes a "Link Copied" HUD (a `role="status"` region); Email Link is a `mailto:`.
  - **Tags:** menu of the seven color tags plus All Tags…, which jumps to that tag. Visitors can't tag files, so this navigates instead.
  - **More (…):** Open (disabled without a selection) and Copy Link.
  - **Search:** expands into a field that filters the current place by project name or tech tag, shows "No results for “…”" when nothing matches, and Esc clears and collapses it.
  - Menus are Base UI `Menu`, styled as macOS menus: frosted popover, 24px rows, blue highlight, scaling from the trigger. A `Menu.GroupLabel` must sit inside `Menu.Group` or `Menu.RadioGroup`, or Base UI throws.
- **Content:** grouped sections with "Show All (n)", like Finder's "Folders / Documents" groups.
  - Every project, case study or side project, is a folder (`/icons/Folder.png`).
  - Click selects (grey icon plate plus a blue label pill). Double-click opens the live project or case study in a new tab.
- Data is copied from `~/Projects/portfolio-3` for the mock.
- Next steps: real data, per-project windows, a list view, search and resizing.

### Spotlight (⌘K / click Siri)
- Built so far (`spotlight.tsx`): Tahoe's layout, a glass capsule with Applications, Files, Actions and Clipboard beside it (⌘1–⌘4) and results in a panel below. It finds apps by name; the Applications scope lists every app as tiles. Return or click opens one the way a Dock click does. Files, Actions and Clipboard show No Results until there is something to search. Project titles are the follow-up. ⌘Space belongs to the OS.
- Target: 680px wide centered pill, `--material-popover`, 22px large input. Fuzzy-searches apps and project titles. Enter opens. Esc or a click outside closes. This is the keyboard user's fastest path to everything.

### Desktop icons
- Right-aligned column: Résumé.pdf, Projects folder. Single click selects (rounded highlight). Double click or Enter opens.

---

## 7. iOS and iPadOS shells (`components/ios/`)

- Fill the real viewport. No fake phone frame. The status bar is decorative except for the clock (follows Language & Region and Date & Time); its glyphs open Control Center. Static glyphs, never fake readings.
- **Home screen** (`home-screen.tsx`): the same icons as the Mac (`lib/apps.ts`), iOS names where they differ (System Settings → **Settings**). Projects keeps its name on iOS so the case studies are easy to find, though it works like the Files app. Icons are 60px (iPhone) / 68px (iPad) squircles; pressing dims and shrinks them.
  - iPhone: 4 columns. Weather, Clock and Spotify widgets are tiles two rows tall (`paginate` in `lib/ios.ts`). Dock: Contact, Links, Ask Me (once live), Settings. Terminal, Cursor and Trash are left off.
  - iPad: widget column on the left, up to 6 columns of icons. Dock: Projects, Contact, Links, Ask Me (once live), Settings | Résumé (recent).
  - Rows fit the measured area, so pages split on any screen. A widget that renders nothing (weather API failed) collapses and the icons close up.
  - Sideways swipe flips pages 1:1 with rubber-banding and momentum (`snapPage`, one page per flick). iOS 26's **Search pill** sits above the Dock and turns into page dots while you swipe.
  - Swipe down from the top-right corner → **Control Center** (`control-center.tsx`: Appearance for real, pretend connectivity toggles). Swipe down anywhere else, or tap the pill → **Search** (`search.tsx`: finds apps by name).
  - Only Files and Settings open; every other icon only answers the press (owner's decision), as on the Mac.
- **App launch** (`app-view.tsx`): one `progress` value (0 = on the icon, 1 = full screen) drives a non-uniform scale from the icon's rect, compensated corner radii and a fade over the icon. The home screen zooms to 1.06 behind it. Go home by swiping up on the home indicator (1:1, velocity first, then 25% travel) or tapping it; Esc too. Focus returns to the icon.
- **Inside an app** (`nav.tsx`): large title that collapses into the bar on scroll; inset grouped lists. iPhone pushes the detail from the right (list slides 30% left under it); iPad shows list and detail side by side. No edge-swipe back: Safari owns that edge.
  - **Projects** (`files-app.tsx`, styled as iOS Files): Finder's places (Recents, Favourites, Tags) and projects; a project opens live in a new tab. iPad shows projects as an icon grid.
  - **Settings** (`settings-app.tsx`): Display & Brightness (iOS-style Light/Dark/Auto), Wallpaper, Language & Region, Date & Time. It reuses the Mac panes and the same stored settings. Accent colour and the Dock panes have no iOS equivalent.
- The whole home layer is `touch-action: none`; scroll views inside apps are `touch-pan-y` + `overscroll-contain`, so nothing triggers pull-to-refresh.
- Not built: Notification Center, lock screen, App Library, jiggle mode, multitasking, sheets, haptics, arrow-key roving focus on the grid.

---

## 8. Accessibility & performance

- **Keyboard:** everything is reachable by Tab. Dock and home grid are `role="toolbar"`/grid with arrow-key roving focus. Windows are `role="dialog"` with `aria-labelledby` = title. Esc closes the topmost window/sheet. ⌘W closes and ⌘M minimizes on macOS. Focus returns to the launching icon on close.
- **Focus ring:** 3px `--primary` at 50% opacity, offset 1px, on `:focus-visible` only.
- **Hit targets:** ≥ 44×44px on the iOS shell. Traffic lights get 4px of invisible hit padding.
- **Semantics:** the OS chrome is decoration around real content. Each app's content is plain semantic HTML (headings, lists, links) and readable without JS (SSR the About and Projects content; the shell hydrates on top).
- **SEO / no-JS fallback:** server-render a simple document version of all sections behind the shell (or under `<noscript>`) so crawlers and screen readers get the full portfolio.
- **Perf budget:** LCP < 2s on 4G. The wallpaper is a single optimized AVIF/WebP (or CSS gradient). App content components are lazy-loaded (`next/dynamic`) when first opened. Use `will-change: transform` only during active drags.

---

## 9. File layout (planned)

```
app/
  page.tsx            ← renders <Desktop/> or <HomeScreen/> by media query
  globals.css         ← tokens (§4) mapped onto shadcn vars
lib/
  apps.ts             ← app registry (§3)
  springs.ts          ← spring tokens (§5.1) + project()/rubberband() helpers
components/
  macos/              ← MenuBar, Window, Dock, Spotlight, DesktopIcon
  ios/                ← StatusBar, HomeScreen, AppView, Sheet, HomeIndicator
  apps/               ← About, Projects, Resume, Contact, Terminal (shell-agnostic content)
content/              ← portfolio copy & project data
public/wallpapers/    ← original light/dark wallpapers
```

Window/app state (open apps, z-order, focused id, minimized, positions) lives in one small React context or `useReducer`. No state library is needed.

---

## 10. Legal / originality guardrails

- **Dock icons (owner's decision, 2026-10-26):** real macOS app icons or community macOS-style icons may be used. They live in `public/icons/<App Name>.png` (144×188 Figma exports with the icon in the top 144px square) and are wired via `image` in `lib/apps.ts`. This is a known copyright/trademark risk: a DMCA notice could take the site down. To back out, delete the `image` fields and the gradient tiles return. Note: macosicons.com's terms (checked 2026-10-26) only allow use "on your own devices". Publishing one on this site needs the creator's permission, unless that icon carries its own license.
- **Case-study file icons (owner's decision, 2026-10-26):** `public/icons/Document.png`, `Contact Card.png`, `Web Link.png` and `Preview.png` are the real Tahoe icons, exported on the owner's Mac with `NSWorkspace.icon(forFile:)` (1024px squares, not the 144×188 Dock exports). Same risk and back-out as the Dock icons.
- **Wallpaper (owner's decision, 2026-10-26):** macOS Sonoma. The light and dark frames were taken from `/System/Library/Desktop Pictures/Sonoma.heic`, center-cropped to 16:10 and saved as `public/wallpapers/sonoma-{light,dark}.webp` (2880×1800). Same Apple-artwork risk as the icons.
- Still no Apple logo and no SF Symbols assets copied as images.
- Don't name UI after Apple products in visible copy ("Finder", "Safari" etc. are fine as internal component names; user-facing labels use our own names like "Projects" and "Links").
- The site must not be mistakable for an actual Apple login or system prompt. No fake permission dialogs, no password fields styled like system auth.

---

## 11. Open questions

- Owner name, bio, project list and résumé PDF (fill `content/`).
- Should Terminal ship in v1 or later?
- Custom accent color, or stay with system blue?

# DESIGN.md — portfolio-macbook

A personal portfolio that **is an operating system**: a macOS-style desktop on laptops/desktops, an iOS-style home screen on phones. Every portfolio section is an "app". The goal is not a screenshot-perfect clone. It should feel fluid and physical the way Apple's software does: instant response, interruptible springs, translucent materials, symmetric motion.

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

One route (`/`), two shells. Pick the shell by **input capability**, not just width:

| Condition | Shell |
| --- | --- |
| `(pointer: fine) and (min-width: 1024px)` | **macOS** (desktop, windows, dock) |
| everything else | **iOS** (home screen, full-screen apps, sheets) |

- Decide in CSS first (`@media`). Use JS (`matchMedia`) only where behavior differs, e.g. drag vs swipe.
- Tablets (≥ 768px, coarse pointer) get the iOS shell with a larger icon grid (iPadOS feel). No third shell.
- Both shells read the **same app registry** (`lib/apps.ts`): id, title, icon, accent color, content component. Content components don't know which shell is rendering them.

Deep links: `/?app=projects` (or `/projects` later if SEO needs it) opens that app on load in either shell.

---

## 3. App registry — portfolio sections as apps

| App | Portfolio content | macOS presentation | iOS presentation |
| --- | --- | --- | --- |
| **About** | Bio, photo, short intro | "About This Mac"-style compact window, opens on first load | First app on the home screen |
| **Projects** | Case studies grid → detail | Finder-style window: sidebar (categories) + grid | Full-screen app with large-title nav, push to detail |
| **Résumé** | Experience, PDF download | Preview-style document window | Full-screen scroll view + share/download button |
| **Contact** | Email, socials, form | Mail-style compose window | Messages-style thread / sheet |
| **Terminal** | Skills/stack as CLI output (easter egg) | Terminal window, typeable (`help`, `skills`, `whoami`) | Hidden from the Dock; shown on the 2nd home page |
| **Safari** | Links: GitHub, LinkedIn, blog | Opens real links in a new tab | Same |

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
- The wallpaper has a light and a dark variant: macOS Sonoma (see §10), loaded only by the macOS shell. A gradient base shows while it loads and on the iOS shell, which needs its own portrait crop.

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

- **Radius:** window `12px`, popover/menu `10px`, Dock `22px`, iOS app icon `22.37%` (squircle approximation: use `border-radius` + `corner-shape: squircle` where supported), iOS sheet top `16px`, buttons `6px` (macOS) / `12px` (iOS) / pill for capsule buttons.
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
│ ◆  Portfolio  File  View  Window  Help        ⌕  ◐  Mon 9:41  │ ← menu bar 28px, --material-bar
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
- 28px tall, full width, `--material-bar`. Left: an original logo glyph (not the Apple logo) → "About this portfolio" menu, then the active app's name in bold and its menus. Right: Spotlight (⌕), theme toggle (◐), live clock.
- Menus open on pointer-down. Once one menu is open, hovering the others switches menus instantly (real macOS behavior).
- Menu items: 22px rows, 6px inset highlight in `--primary` with white text.

### Windows
- Title bar 28px (52px "unified" when the window has a toolbar). Traffic lights at 12px diameter, 8px gap, 20px from the left edge, vertically centered. Glyphs (×, −, ⤢) appear on hover of the **group**.
- **Close** = close window (app stays in the Dock with an indicator dot until "quit"). **Minimize** = scale/translate into the Dock icon (no genie distortion; plain scale is fine). **Zoom** = fill the area between menu bar and Dock with `spring.move`.
- Drag by the title bar with 1:1 tracking. Rubber-band against the menu bar. Windows can partially leave the viewport but must keep ≥ 40px of title bar visible.
- Resizable from edges/corners (min 400×300). Focus raises the window (z-order stack in state), and unfocused windows dim their traffic lights to gray.
- Double-click the title bar = zoom.
- On first load, open **About** centered and slightly above middle so the visitor isn't greeted by an empty desktop.

### Dock
- Centered, 4px above the bottom, 48px slots with the icon tile at 84% of the slot (macOS icon grid). Dark mode: near-black glass `rgb(22 22 24 / .72)` with a 1px inner light edge and 0.5px outer dark hairline. Light mode: white glass.
- Running apps show a 4px dot under the tile. Red badges (`#FF3B30`, 18px) mark unread items, such as Contact.
- A vertical divider separates apps from the trailing section (Résumé document, Trash), as on macOS.
- **Magnification:** icons near the cursor scale up to 1.6× using a cosine falloff over ~3 icons. Size runs through a very fast critically damped spring (`visualDuration: 0.12`), so it tracks the pointer with no visible lag and settles smoothly when the cursor leaves. Off under reduced motion. Icons animate `width`/`height`, not `scale`, so neighbours get pushed apart. This is the one deliberate exception to the transform-only rule.
- Click: icon bounces once (`spring.momentum`, the only "unprompted" bounce, because it signals launch) and the window opens from the icon.
- Tooltip label above the hovered icon, `--material-popover`.

### Widgets
- **Weather** (`components/macos/weather-widget.tsx`): macOS medium widget (364×170, 22px radius), fixed top-left. Left side: the visitor's city and current temperature. Right side: condition icon, condition and H/L. Bottom row: "Now" (the current reading) plus the next 5 hours, in the location's own timezone.
- Location comes from Vercel's `x-vercel-ip-*` request headers, so there's no permission prompt. Coordinates are rounded to 2 decimals (~1km) so nearby visitors share a cached forecast. Falls back to Adenta locally or when the location is missing or invalid.
- Data from Open-Meteo (no key, cached 15 min, 3s timeout). The `title` attribute carries the "Weather data by Open-Meteo.com" credit its license requires. °F for US visitors, °C elsewhere.
- Background follows conditions: blue for clear or partly cloudy days, grey for overcast, rain, fog or snow, navy at night. It doesn't change with the site theme, matching Apple.
- The widget streams in behind `<Suspense>`, and if the fetch fails it simply doesn't appear. Desktop shell only for now.

- **Clock + availability** (`components/macos/clock-widget.tsx`): medium widget below Weather, in the macOS World Clock style. Two analog faces, "Accra" (`Africa/Accra`) and "Local" (the visitor's browser timezone), each dark between 6pm and 6am, with an orange second hand (hidden under reduced motion). Right side: "Available", the `AVAILABILITY` text ("Full-time & freelance"), and the time difference via `describeOffset` in `lib/time.ts` (tests: `pnpm test`). Renders in the browser only, using `useSyncExternalStore` with a null server snapshot. Follows the site theme.
- **Featured projects** (`components/macos/featured-widget.tsx`, data in `lib/featured.ts`): large widget (364×382) in the Photos-widget style, below Clock. It falls back to medium height (170) when the window is under 880px tall, so the column clears the Dock. It rotates through the three case studies from portfolio-3 (Papermap, Renmo, BeyondH1B) every 7s with a 700ms crossfade.
  - Pauses on hover, on focus and in hidden tabs, and never auto-rotates under reduced motion. The dots are buttons and act as the manual control.
  - Images are full portfolio-3 screenshots at 1400px wide (WebP, 33–45KB) in `public/projects/`, cropped by `object-cover` and served via `sizes` at their rendered width (~634px in the large widget).
  - Clicking opens the case study at `jeromeghartey.vercel.app/work/<slug>` in a new tab until the Projects app exists.
- Widgets live in one fixed column (`top-12 left-6`, 16px gap) in `app/page.tsx`. Planned next: Spotify Now Playing.

### Spotlight (⌘K / ⌘Space / click ⌕)
- 680px wide centered pill, `--material-popover`, 22px large input. Fuzzy-searches apps and project titles. Enter opens. Esc or a click outside closes. This is the keyboard user's fastest path to everything.

### Desktop icons
- Right-aligned column: Résumé.pdf, Projects folder. Single click selects (rounded highlight). Double click or Enter opens.

---

## 7. iOS shell

```
┌─────────────────────┐
│ 9:41        ▂▄▆ ▮▮▮ │ ← status bar 47px (decorative; clock is live)
│                     │
│  ◉    ◉    ◉    ◉   │ ← 4-col grid, 60px icons, caption labels
│ About Proj Résumé Mail│
│  ◉    ◉             │
│                     │
│        • ○          │ ← page dots
│ ╭─────────────────╮ │
│ │  ◉   ◉   ◉   ◉  │ │ ← dock, --material-dock, 4 icons
│ ╰─────────────────╯ │
│        ────         │ ← home indicator 134×5px
└─────────────────────┘
```

- Fill the real viewport (`100dvh`). Don't draw a fake phone frame on real phones. Respect `env(safe-area-inset-*)`. The status bar is decorative except for the clock. Don't fake battery or signal readings as if they were real data. Use static glyphs.
- **Home screen:** 4-column grid, 60px icons (squircle), caption labels below. Horizontal page swipe with momentum projection + rubber-band at the ends. Page 2 holds Terminal and fun extras.
- **App launch:** the app zooms from the icon's rect to full screen (`spring.default`), with icon→app crossfade in the first 30%. While the app is open, the home screen behind it scales to 0.94 and dims.
- **Inside an app:** large-title nav bar that collapses to an inline 17px title on scroll, with a scroll-edge blur under the nav instead of a hairline. Back button top-left ("‹ Projects"). Push navigation slides from the right and returns to the right, and an edge-swipe from the left goes back (1:1, velocity-decided).
- **Go home:** swipe up from the home indicator. The app shrinks 1:1 with the finger toward its icon. Release with upward velocity or > 30% travel → returns to the icon (`spring.momentum`). Otherwise it springs back open. A tap on the home indicator also goes home (discoverability).
- **Sheets** (Contact form, project quick-look): detents at medium (50%) and large (92%), grabber pill, drag to dismiss with projection. Medium detent has no scrim (parallel task). Large detent dims and pushes back the parent (scale 0.94, 10px top radius).
- **Haptics:** `navigator.vibrate(10)` on detent snap and app launch only, where supported. Nothing else.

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
- **Wallpaper (owner's decision, 2026-10-26):** macOS Sonoma. The light and dark frames were taken from `/System/Library/Desktop Pictures/Sonoma.heic`, center-cropped to 16:10 and saved as `public/wallpapers/sonoma-{light,dark}.webp` (2880×1800). Same Apple-artwork risk as the icons.
- Still no Apple logo and no SF Symbols assets copied as images.
- Don't name UI after Apple products in visible copy ("Finder", "Safari" etc. are fine as internal component names; user-facing labels use our own names like "Projects" and "Links").
- The site must not be mistakable for an actual Apple login or system prompt. No fake permission dialogs, no password fields styled like system auth.

---

## 11. Open questions

- Owner name, bio, project list and résumé PDF (fill `content/`).
- Should Terminal ship in v1 or later?
- Custom accent color, or stay with system blue?

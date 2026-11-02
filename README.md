# portfolio-macbook

My portfolio, built as a working computer. On a laptop it's a Mac desktop. On an iPad or a phone it's an iPadOS or iOS
home screen. Same URL, same content.

**Live:** [jeromeghartey1.vercel.app](https://jeromeghartey1.vercel.app)

Everything a recruiter needs is one or two clicks from load: the name card has "See my best work", Contact and CV, and
the Papermap case study opens by itself on the desktop. The rest is there for anyone who wants to look around: windows
that drag, resize and minimise into the Dock with a genie effect, Spotlight, App Exposé, a Terminal, and
interruptible spring animations throughout.

## What's in it

- **Case studies** for Papermap, Renmo and BalliQ, written as Read Me files (`content/case-studies/`)
- **Notes** on how the site works: the two shells, the genie effect, the springs, and how I work with AI
  (`content/notes/`)
- **Résumé** as a PDF, plus a Terminal that answers `whoami`, `skills` and `experience`
- **Ask Me**, a small assistant that answers questions about my work
- **Cursor**, which shows this repo's source inside the site

## How it's built

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 and Motion, with Base UI under the menus and popovers.

| Where | What |
|---|---|
| `components/macos/` | The Mac shell: desktop, windows, Dock, menu bar, Spotlight, tour |
| `components/ios/` | The iPhone and iPad shells: home screen, app views, iPad windows |
| `components/apps/` | The apps both shells open: About, Contact, Terminal, Notes, Calendar and more |
| `lib/` | Pure logic (window maths, the genie curve, page packing, parsing), most with a test beside it |
| `content/` | The words: case studies, notes, résumé |
| `DESIGN.md` | The design brief: principles, motion system, tokens and each shell's rules |

Which shell renders is decided by input, not just width (`deviceFor` in `lib/ios.ts`): a precise pointer on a wide
screen gets the Mac, and everything else gets iOS, sized by the screen's shorter side.

## Running it

```bash
pnpm install
pnpm dev        # http://localhost:3000
pnpm test       # unit tests for lib/
pnpm typecheck
pnpm lint
```

Two features need keys in `.env.local`. Without them the site still runs: the Spotify widget is left out, and Ask Me
answers that it isn't connected.

```bash
SPOTIFY_CLIENT_ID=
SPOTIFY_CLIENT_SECRET=
SPOTIFY_REFRESH_TOKEN=   # "last played" on the desktop
AI_GATEWAY_API_KEY=      # Ask Me
```

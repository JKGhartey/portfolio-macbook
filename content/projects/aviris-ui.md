## What It Is

Aviris UI is a React component library I built in early 2025, on top of shadcn/ui and Tailwind. It's three things: a set of components, a CLI that copies them into your project, and a docs site that shows each one with live examples and a props table. Quube, the studio I build with, lists it as one of its own products.

![The Aviris UI landing page](/case-studies/aviris-ui/aviris-ui-home.png)

> The link in this folder opens the landing page. "Explore Components" opens the live docs site, with every component, its examples and props table. The templates app is a landing page so far, with starters coming soon.

The stack: **React, TypeScript, Next.js, Tailwind CSS, shadcn/ui on Radix UI, Framer Motion, Turborepo**.

## Three Repos in Six Weeks

It started in February 2025 as a single Next.js app, the components and their demo pages in one place. Within a week I'd split the installer out into its own package, `aviris-cli`, and published it on npm.

By March the single app was doing too many jobs, so I moved everything into a **Turborepo monorepo**:

```
apps/
├── www/         → the landing page (the live site)
├── docs/        → component docs and guides
└── templates/   → starter templates
packages/
├── ui/                  → the components
├── seo/                 → shared metadata for all three apps
├── eslint-config/
└── typescript-config/
```

Shared configs meant three apps with the same lint rules and TypeScript settings, and one `seo` package instead of three copies of the same metadata code.

## The Components

The base layer is shadcn/ui: buttons, dialogs, tabs, tables, tooltips, sheets and the rest, on Radix primitives, so keyboard handling and focus management come with them. On top of that I built the components shadcn doesn't ship:

- **FileUpload**: drag-and-drop on react-dropzone, per-file progress and status, image previews, and file-type icons for PDF, Word, Excel, PowerPoint, code and archives
- **FolderStructure**: a file tree that opens and closes with Framer Motion
- **FloatingActionBar**: a bar of actions that animates in when something is selected
- **Notifications**: a notification stack with variants, plus a `useNotifications` hook to drive it
- **APITable**: the props table the docs use for every component

![Why Aviris: quick setup, production ready, always updated](/case-studies/aviris-ui/why-aviris.png)

## A CLI That Copies, Not a Package That Locks In

The CLI follows shadcn's model: you don't install Aviris as a dependency, you copy the source into your project and own it from there.

- `aviris init` sets up the folders and the `cn()` utility the components expect
- `aviris list` shows what's available
- `aviris add file-upload` downloads the component's files from GitHub into your `components/` folder and installs what it depends on

It won't overwrite a file you've changed unless you pass `--overwrite`. The registry behind it records each component's files, npm dependencies and the shadcn primitives it builds on, so `add` knows everything it has to bring along.

![The component features section](/case-studies/aviris-ui/features.png)

## Docs From One Registry

The docs site has one component page, `components/[id]`, not one page per component. Each component is a config object in a registry: name, status (stable, beta or coming soon), examples with live previews, its props and metadata. Documenting a new component means adding one config. The page, the sidebar entry and the props table follow from it.

Around that sit the written guides: installation, theming, styling and variants, then accessibility, performance, deployment, contributing and troubleshooting.

![Starter templates section](/case-studies/aviris-ui/templates.png)

## Looking Back

Aviris was where I worked out how a component library is actually put together: what belongs in a shared package, what belongs in the app, and why copying source into a project ages better than a versioned dependency for UI code people will want to change.

The registry pattern stuck with me most. Docs that come from data stay in step with the components. Docs written page by page drift.

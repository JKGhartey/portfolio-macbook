## The Problem Worth Solving

[Papermap](https://papermap.ai) is an AI-powered data platform for small and medium-sized businesses that don't have dedicated data teams, the ones drowning in disconnected Excel sheets, Shopify dashboards, and Stripe logs.

> Connect all your data in seconds, let Alan, Papermap's AI, clean and standardize it, and get real-time insights. No SQL. No data engineering. Just plug in and go.

![Papermap landing page](/case-studies/papermap/papermap-landing.png)

I joined the team in October 2024 as the frontend developer, working alongside Simeon Nortey, Benedict Quartey, and Jeremiah Longmantey. My job: make all of that power accessible to people who've never touched a database.

## Making Complexity Disappear

The core challenge was translating deeply technical operations (data source connections, Alan-driven standardization, real-time querying, automated alerts) into interfaces non-technical users could navigate without thinking twice.

- How do I make connecting a database feel as simple as signing into an app?
- How do I build a UI that works for a solo founder _and_ an enterprise embedding Papermap white-label?
- How do I keep the experience snappy with real-time data streams behind every screen?

These shaped every decision I made.

## Designing for Clarity

> "See everything without clicking."

That was the team's guiding principle, a direction Benedict set early on. My job was to make it real in the UI.

I tested different layouts (tabbed views vs. single-scroll, card grids vs. list views) and landed on a single-view dashboard that surfaces everything in context. Harder to build, but users understand their data state at a glance.

The harder part was deciding what _not_ to show. I iterated through multiple dashboard hierarchies, cutting until only the most actionable information remained at the top level. Everything else is one intentional step away.

---

### Visual restraint

The color palette is clean and confident: modern, minimal, with strong typographic hierarchy and deliberate whitespace. Accent colors are reserved for things that need attention: alerts, status changes, actionable prompts. Everything else stays calm.

I implemented dark and light modes with equal care: separate color tokens for each theme rather than just inverting values, ensuring contrast and hierarchy hold up in either mode.

```colors
Primary: #10B981 / #059669
Secondary: #E2E8F0 / #1E293B
Background: #FFFFFF / #0F172A
Foreground: #0F172A / #F8FAFC
Accent: #14B8A6 / #0D9488
```

![Papermap dashboard, dark mode](/case-studies/papermap/dashboard-dark.png)

![Papermap dashboard, light mode](/case-studies/papermap/dashboard-light.png)

## Onboarding That Feels Like a Conversation

> Most data platforms show you an empty state and ask you to do work before you see value. Papermap flips that.

When a new user signs up, they're greeted by Alan in a conversational flow, not a blank dashboard or a long wizard. I built the entire chat interface: the prompt input, the streaming response window, and the layout holding the chat alongside the charts and tables Alan generates.

I used **Framer Motion** for animations: smooth transitions on new messages, resizing between compact and expanded views, and animating between content types. The chat is the first thing users interact with, so the polish had to be right.

![Papermap onboarding chat](/case-studies/papermap/onboarding-chat.png)

---

### Synthetic data from day one

If a user hasn't connected real data yet, Alan generates synthetic data based on their answers. A coffee shop owner sees sample inventory and sales. An e-commerce founder sees Shopify-style order volumes.

The backend handles generation. My job was making the dashboard render it identically to real data, so the experience is seamless regardless of source.

> By the time you connect real data, you already know exactly how the platform works.

## The Building Blocks

A large part of my work has been the component library that makes the product feel cohesive day to day:

- **Widgets**: Metrics, summaries, and status indicators. Self-contained, data-adaptive.
- **Integration modals**: Status flows for data source connections: in progress, completed, needs attention.
- **Workspace/dashboard switcher**: Quick-access jumping between workspaces without navigating through menus.
- **Dashboard and workspace cards**: At-a-glance overviews: key metrics, last updated, status.
- **Toolbar**: Contextual actions that adapt to what the user is viewing.
- **Chat interface**: The full Alan experience: prompt input, streaming responses, inline charts and tables.

![Core UI components](/case-studies/papermap/core-components.png)

> I introduced shadcn/ui to the team early on. It gave us a consistent, accessible foundation that sped up component development across the board.

## Under the Hood

The team uses a three-tier API architecture, a pattern Simeon established:

- **Centralized endpoints file**: Every API URL in one place. One change to update a path or swap environments.
- **Service layer**: Related endpoints grouped into service files with encapsulated fetch logic and error handling.
- **React Query hooks**: Components never call APIs directly. Hooks like `useWorkspaces()` give automatic caching, refetching, optimistic updates, and loading states.

I've built every frontend feature within this architecture for 16+ months. What I added on top is the component layer: making sure clean data access translates into polished interfaces with proper loading, error, and empty states.

---

### The stack

**Next.js** for routing, SSR, and the infrastructure a production SaaS needs. **Tailwind CSS** for co-located, predictable styling, faster than CSS Modules for iteration. **shadcn/ui** as our component foundation: accessible primitives we own and customize, not a rigid library we fight against.

> Introducing shadcn/ui became one of the highest-impact decisions I made on the project. The team adopted it quickly and it significantly sped up shipping.

## How It All Comes Together

### Data source onboarding

Select a source, authenticate, you're in. I built an adapter pattern: each integration defines its own config schema, and the UI renders the right fields dynamically. Adding a new integration means adding a config, not building a new page.

### Dashboard & insights

The main view surfaces key metrics, Alan-generated insights, and alerts on load. Charts are built for clarity over decoration: bar, line, and summary cards, nothing more.

Real-time data was one of the harder problems. I used debounced updates and smooth transitions so numbers refresh without jarring layout shifts, the difference between a dashboard that feels alive and one that feels unstable.

## What We Shipped

- **Platform live and growing**: real users onboarding daily
- **Zero-to-value onboarding**: synthetic data means users see a working dashboard before connecting real sources
- **Sub-second page loads**: optimized rendering across all tiers
- **16+ months, zero architecture rewrites**: the three-tier pattern has held up
- **White-label ready**: multi-tenant deployments with per-tenant theming
- **Dark and light mode**: fully designed dual-theme system

## Looking Back, Building Forward

This is the longest-running project I've been part of, and it's taught me that the decisions that matter most aren't the exciting ones. Introducing shadcn, investing early in multi-tenant theming, building separate color tokens for each theme: these are the reason the codebase is still fast to work in 16 months later.

> The biggest lesson has been about restraint. The best decisions I made were about what _not_ to put on screen.

Working on an AI-driven product has sharpened how I think about frontend-backend contracts. Alan evolves constantly, which means the frontend has to be flexible without being fragile. Building the chat flow taught me to design components that handle unpredictable response shapes and streaming data gracefully, a skill that transfers well beyond this project.

This is still an active build. The foundation is solid, the patterns are proven, and every new feature validates or challenges the decisions I've made.

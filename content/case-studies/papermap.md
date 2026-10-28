## The Problem Worth Solving

[Papermap](https://papermap.ai) is an AI-powered data platform for small and medium-sized businesses that don't have dedicated data teams, the ones drowning in disconnected Excel sheets, Shopify dashboards, and Stripe logs.

> Connect all your data in seconds, let Alan, Papermap's AI, clean and standardize it, and get real-time insights. No SQL. No data engineering. Just plug in and go.

![Papermap landing page](/case-studies/papermap/papermap-landing.png)

I joined the team in October 2024 as the frontend developer, working alongside Simeon Nortey, Benedict Quartey, and Jeremiah Longmantey. My job: make all of that power accessible to people who've never touched a database.

## Making Complexity Disappear

The core challenge was translating deeply technical operations (data source connections, Alan-driven standardization, real-time querying, automated workflows) into interfaces non-technical users could navigate without thinking twice.

- How do I make connecting a database feel as simple as signing into an app?
- How do I build a UI that works for a solo founder _and_ an enterprise embedding Papermap white-label?
- How do I keep the experience snappy with real-time data streams behind every screen?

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

## Giving the Dashboard the Screen

For most of the product's life, every page sat under two bars of chrome: a 56px header with a dashboard dropdown, and a second 56px row of section tabs under it. That's over 100px of navigation stacked above the one thing people came to look at.

In August 2026 I rebuilt the app shell around a simple rule: the user's data gets the space, the navigation gets out of the way.

- **Sections moved into a side rail.** Home, Dashboard, Reports, Sources and Reminders became labelled icons in a 76px rail down the left edge, alongside the Slack, WhatsApp and notification controls that used to crowd the header. Vertical space is what dashboards run out of first; a slim column costs far less of it than a row.
- **The dashboard dropdown became tabs.** Dashboards in a workspace now sit as tabs along the top, so switching between them is one click instead of open, scan, pick.
- **Navigation can disappear completely.** One click, or ⌘B, hides the rail and the dashboard runs edge to edge, effectively full screen. Moving the pointer to the left edge peeks the rail back without pinning it, so you're never stuck without a way out.

![The rebuilt shell: a slim rail on the left, dashboard tabs on top, and the rest of the screen for data](/case-studies/papermap/dashboard-light.png)

![The same dashboard in dark mode](/case-studies/papermap/dashboard-dark.png)

The workspaces page works the same way. Search, filters and sorting live in a sidebar on the right, out of the reading path, and it collapses so the grid can take the full width. Each workspace is a folder showing the logos of the sources inside it, so you can tell a Shopify workspace from a Postgres one before reading a word.

![Workspaces as folders, with filters in a collapsible sidebar on the right](/case-studies/papermap/workspaces.png)

> Every pixel of chrome is a pixel of data the user doesn't see. The shell's job is to be there when you reach for it and invisible when you don't.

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

## Automations Without the Engineering

Automations let Papermap do work on its own: **Rundowns** (a multi-step read across your sources), **Workflows** (a recurring task described once and run on repeat) and **Reminders** (reports and alerts when your data moves). The automations hub opens right on the workspaces page, so it's one click from the place people already start.

![The automations hub: Rundowns, Workflows and Reminders, each in one sentence](/case-studies/papermap/automations.png)

Workflows were the hard one. Benedict built the first workflow view in July 2026, and it worked, but it spoke the backend's language: nodes, bindings, connectors, run inputs. Over September and October I reworked the UI around one question: would someone who has never heard the word "webhook" know what to do next?

### Start from a sentence

The builder opens on a single question, **"What should happen?"**, with a placeholder that shows the shape of a good answer: "Every weekday morning, fetch our latest sales and send a concise summary to Slack…". Underneath are starter prompts named for outcomes: "Daily sales summary to Slack", "Log invoices from Gmail", "Weekly report by email". Each fills in a complete sentence to edit, so nobody faces an empty box.

Every workflow in the list carries a plain status: **Live**, **Draft**, or **Needs answer** when Alan has paused a build to ask something. Run counts read "11 runs" or "Not run yet", never a raw state name.

![The workflow builder: describe it in a sentence, and every workflow's status in plain words](/case-studies/papermap/workflows.png)

### Rewriting the words

Most of the UX work here was copy. A few of the before-and-after pairs:

- "Review this overview before opening the workflow definition and execution controls." became "This workflow is live. Open it to see its steps, run it now, or change when it runs."
- "General nodes only · pick connectors below" became "No apps picked yet. Alan can still use built-in steps."
- App states went from "Available" and "Add to build" to "Connected" and "Not connected yet".
- "Node setup saved" became "Changes saved on the latest draft".
- A step's input source went from "Run input" to "From each run".
- "Give an external system this URL so it can POST the published workflow input" became "Another app can start this workflow by sending a POST request to this URL".
- "The workflow agent asked Alan a design question" became "Alan is working out a detail of the design. Open the canvas to follow along."

The pattern in every pair: say what it means for the user, name things the way they already name them (apps, not connectors; changes, not node setup), and end on what to do next.

### A canvas that reads like a recipe

On the canvas, each step leads with what it does in plain words ("Find newsletters from the last 30 days", "Group senders and build digest") and puts the technical detail (the app, the action, the step number) in a small label above it. The actions along the bottom are verbs: Check, Publish, Run workflow, Schedule.

![A live workflow's steps, each led by what it does](/case-studies/papermap/workflow-canvas.png)

![The same canvas in dark mode](/case-studies/papermap/workflow-canvas-dark.png)

A few smaller changes carry the same idea:

- **Questions instead of dead ends.** When Alan needs a detail to finish a build, it asks in a card with suggested answers, an "Or write your own answer…" field, and full keyboard support.
- **Failures come with a way forward.** When a step fails, one action hands it to Alan with the instruction to find the cause, fix it, and if it needs something from the user, like reconnecting an account, say exactly what.
- **No time zone picker.** Schedules used to ask for a time zone. Now you pick a time in your own time and it's converted behind the scenes.
- **A guided tour** walks first-time users through building their first workflow and rundown.

Kwabena Obeng Yeboah, on the backend, made the matching change on his side: the internal commands Alan uses to run a step no longer show on the canvas at all.

> Non-technical users don't need less power. They need the power described in their words.

## The Marketing Site

I also built most of the public site, on the same rules as the app: one idea per page, plain language, and the product shown working rather than described. The home headline cycles through the questions owners actually ask ("Papermap unifies your data and tells you… when to reorder inventory, before it's too late").

![Pricing: four plans, one recommended, no fine print up top](/case-studies/papermap/landing-pricing.png)

![Data sources: every integration, filterable by type and searchable](/case-studies/papermap/landing-data-sources.png)

![Case studies from Papermap customers](/case-studies/papermap/landing-case-studies.png)

![The private equity page, pitched at firms running a portfolio of companies](/case-studies/papermap/landing-private-equity.png)

![The terminal page for Papermap's TUI, with an answer streaming in a mock terminal](/case-studies/papermap/landing-terminal.png)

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

I've built every frontend feature within this architecture for two years. What I added on top is the component layer: making sure clean data access translates into polished interfaces with proper loading, error, and empty states.

---

### The stack

**Next.js** for routing, SSR, and the infrastructure a production SaaS needs. **Tailwind CSS** for co-located, predictable styling, faster than CSS Modules for iteration. **shadcn/ui** as our component foundation: accessible primitives we own and customize, not a rigid library we fight against.

## How It All Comes Together

### Data source onboarding

Select a source, authenticate, you're in. I built an adapter pattern: each integration defines its own config schema, and the UI renders the right fields dynamically. Adding a new integration means adding a config, not building a new page.

### Dashboard & insights

The main view surfaces key metrics, Alan-generated insights, and alerts on load. Charts are built for clarity over decoration: bar, line, and summary cards, nothing more.

Real-time data was one of the harder problems. I used debounced updates and smooth transitions so numbers refresh without jarring layout shifts, the difference between a dashboard that feels alive and one that feels unstable.

## What We Shipped

- **Platform live and growing**: real users onboarding daily
- **Zero-to-value onboarding**: synthetic data means users see a working dashboard before connecting real sources
- **An app shell that gets out of the way**: a slim side rail in place of two header bars, and a full-screen mode one keystroke away
- **Automations in plain language**: workflows described in a sentence and explained in the user's words
- **Sub-second page loads**: optimized rendering across all tiers
- **Two years, zero architecture rewrites**: the three-tier pattern has held up
- **White-label ready**: multi-tenant deployments with per-tenant theming
- **Dark and light mode**: fully designed dual-theme system

## Looking Back, Building Forward

This is the longest-running project I've been part of, and it's taught me that the decisions that matter most aren't the exciting ones. Introducing shadcn, investing early in multi-tenant theming, building separate color tokens for each theme: these are the reason the codebase is still fast to work in two years later.

> The biggest lesson has been about restraint. The best decisions I made were about what _not_ to put on screen.

That held for chrome as much as content. Moving the navigation aside and taking the jargon out of the workflow builder were both subtractions, and both made the product feel bigger.

Working on an AI-driven product has sharpened how I think about frontend-backend contracts. Alan evolves constantly, which means the frontend has to be flexible without being fragile. Building the chat flow taught me to design components that handle unpredictable response shapes and streaming data gracefully, a skill that transfers well beyond this project.

This is still an active build. The foundation is solid, the patterns are proven, and every new feature validates or challenges the decisions I've made.

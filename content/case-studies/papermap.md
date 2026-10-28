## The Problem Worth Solving

[Papermap](https://papermap.ai) is an AI data platform for small and medium-sized businesses without a data team: the ones running on disconnected Excel sheets, Shopify dashboards and Stripe logs. You connect your sources, Alan, Papermap's AI, cleans and standardises the data, and you get insights without writing a line of SQL.

![Papermap landing page](/case-studies/papermap/papermap-landing.png)

I joined in January 2025 as a frontend engineer, alongside Simeon Nortey, Benedict Quartey and Jeremiah Longmantey. My job: make all of that usable by people who have never touched a database.

## Giving the Dashboard the Screen

For most of the product's life, every page sat under two bars of chrome: a 56px header with a dashboard dropdown, and a second 56px row of section tabs under it. That's over 100px of navigation above the one thing people came to look at.

**Before:** the dashboard dropdown in the header, a row of section tabs under it, and only then the data.

![Before: the dashboard dropdown in the header, a row of section tabs under it, then the data](/case-studies/papermap/shell-before.png)

In August 2026 I rebuilt the shell around one rule: the data gets the space, the navigation gets out of the way.

- **Sections moved into a side rail.** Home, Dashboard, Reports, Sources and Reminders became labelled icons in a 76px rail on the left, along with the Slack, WhatsApp and notification controls that used to crowd the header. Dashboards run out of vertical space first, and a slim column costs far less of it than a row.
- **The dashboard dropdown became tabs.** Switching dashboards is one click instead of open, scan, pick.
- **Navigation can disappear.** One click, or ⌘B, hides the rail and the dashboard runs edge to edge. Moving the pointer to the left edge peeks it back, so you're never stuck without a way out.

**After:** one slim rail on the left, dashboard tabs on top, and the rest of the screen for data.

![After: a slim rail on the left, dashboard tabs on top, and the rest of the screen for data](/case-studies/papermap/dashboard-dark.png)

> Every pixel of chrome is a pixel of data the user doesn't see.

## Onboarding That Feels Like a Conversation

Most data platforms open on an empty state and ask you to do work before you see any value. Papermap opens on a conversation. New users are greeted by Alan, not a blank dashboard or a long wizard. I built the chat: the prompt input, the streaming responses, and the layout that holds the chat beside the charts and tables Alan generates, animated with Framer Motion.

Alan's answers come back as JSON, so I built a schema-driven rendering layer that turns them into interactive charts, with variations users can switch between.

If a user hasn't connected real data yet, Alan generates synthetic data from their answers: a coffee shop owner sees sample inventory and sales, an e-commerce founder sees Shopify-style orders. The backend generates it; I made the dashboard render it exactly like real data. By the time people connect their own sources, they already know how the product works.

By the team's estimate, the conversational onboarding lifted completion by about 50%, and the chart layer raised engagement with charts by about 40%.

![Papermap onboarding chat](/case-studies/papermap/onboarding-chat.png)

## Automations Without the Engineering

Automations let Papermap do work on its own: **Rundowns** (a multi-step read across your sources), **Workflows** (a task described once and run on repeat) and **Reminders** (alerts when your data moves).

Benedict built the first workflow view in July 2026. It worked, but it spoke the backend's language: nodes, bindings, connectors, run inputs. Over September and October I reworked it around one question: would someone who has never heard the word "webhook" know what to do next?

The builder now opens on one question, **"What should happen?"**, with starter prompts named for outcomes, like "Daily sales summary to Slack", so nobody faces an empty box. Every workflow carries a plain status: **Live**, **Draft**, or **Needs answer** when Alan has paused to ask something.

![The workflow builder: describe it in a sentence, and every workflow's status in plain words](/case-studies/papermap/workflows.png)

Most of the work was copy. A few of the before-and-after pairs:

- "Review this overview before opening the workflow definition and execution controls." became "This workflow is live. Open it to see its steps, run it now, or change when it runs."
- "General nodes only · pick connectors below" became "No apps picked yet. Alan can still use built-in steps."
- "Node setup saved" became "Changes saved on the latest draft".
- "The workflow agent asked Alan a design question" became "Alan is working out a detail of the design. Open the canvas to follow along."

The pattern in every pair: say what it means for the user, use the words they already use (apps, not connectors), and end on what to do next. The canvas works the same way: each step leads with what it does in plain words ("Find newsletters from the last 30 days") and puts the app and action in a small label above it.

![A live workflow's steps, each led by what it does](/case-studies/papermap/workflow-canvas.png)

> Non-technical users don't need less power. They need the power described in their words.

## The Building Blocks

I also built most of the public site, on the same rules as the app: one idea per page, plain language, and the product shown working rather than described.

![Pricing: four plans, one recommended, no fine print up top](/case-studies/papermap/landing-pricing.png)

Underneath both is the component library: widgets, integration status modals, the workspace switcher, dashboard cards, the toolbar and the chat. I introduced shadcn/ui early on, which gave the team an accessible base we own rather than a library we fight. Data sources use an adapter pattern: each integration defines its own config schema and the UI renders the right fields, so adding an integration means adding a config, not building a page. It all sits on Simeon's three-tier API pattern (one endpoints file, a service layer, React Query hooks), which has held for nearly two years without a rewrite.

## What We Shipped

- **An app shell that gets out of the way:** a slim side rail in place of two header bars, and full screen one keystroke away
- **Zero-to-value onboarding:** a working dashboard before any real data is connected, and about 50% better completion
- **Charts from AI answers:** about 40% more engagement with charts
- **Dashboards that save time:** about 35% less time on everyday dashboard tasks
- **Automations in plain language:** workflows described in a sentence and explained in the user's words
- **White-label ready:** per-tenant theming, with dark and light mode designed separately
- **Nearly two years, zero architecture rewrites**

The percentages are the team's estimates, not controlled tests.

## Looking Back

Two things I'd do differently.

I worked under the two-bar header for a year and a half before I rebuilt it. Everyone could see it took space from the dashboard, but it had become "how the app looks", and every month more screens were built around it. Chrome that steals space from the main content is worth fixing early, because it only gets harder to move.

The second is copy. We shipped workflows in the backend's words, and most of the fix afterwards was rewriting them. Now I write the labels, empty states and errors with the feature, in the user's words, and I treat a sentence a user can't act on as a bug.

> The best decisions I made on Papermap were about what not to put on screen.

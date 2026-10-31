## What I Was Brought In to Build

> The BeyondH1B site is offline for now, so there's no live link. The screenshots below show the product as it shipped.

BeyondH1B is a SaaS platform that streamlines U.S. visa eligibility assessments for immigration law firms, corporations, and individuals. The traditional intake process (collecting documents, analyzing eligibility across multiple visa categories, scoring legal criteria) is slow, manual, and expensive. BeyondH1B puts AI at the center of it.

I led the frontend alongside Jeremiah Longmantey and Simeon Nortey, with Paa Kwesi Oppong driving the backend. I owned the architecture, the design system, and the core product features: multi-tenant organization management, AI-powered applicant assessments, real-time progress UX, admin prompt controls, analytics dashboards, auth flows, and onboarding.

![BeyondH1B platform overview](/case-studies/beyondh1b/hero.png)

> This wasn't a feature inside a larger product. It was the product, and the frontend was mine to define.

The stack: **Next.js 16, React 19, TypeScript, Tailwind CSS v4, Redux Toolkit, TanStack Query, TanStack Table v8, Radix UI, Framer Motion, Recharts, Monaco Editor, React Hook Form + Zod**.

## The Architecture Decision That Made Everything Else Easier

The application lives inside a Turborepo monorepo alongside a NestJS backend. The routing structure was the first decision that mattered, and I got it right early.

```
(authenticated)/
├── (admin)/          → superadmin views
├── organization/     → firm/company views
├── (prospect)/       → applicant views
└── firm-onboarding/  → multi-step wizard
```

Next.js App Router route groups let me enforce access at the layout level via middleware: no per-page auth checks, no conditional rendering based on role. Superadmins, org admins, and applicants each live in their own layout context. A restricted route simply doesn't render for a user who lacks access.

State is split by ownership, not convenience: **Redux Toolkit** for client-owned state (session, view toggles, UI preferences), **TanStack Query** for everything server-derived. This matters in practice: when the assessment polling logic changed, it touched one query hook, not a shared reducer the rest of the app depended on.

![Organization management view](/case-studies/beyondh1b/about-page.png)

> The goal was a codebase where each concern knows its boundaries. After three months of shipping features, nothing bled.

## A Design System That Scales Without Maintenance

I built the design system from scratch on Tailwind CSS v4, with CSS custom properties as the single source of truth for every design token (colors, radii, shadows, typography, chart palettes), all defined in `globals.css`. Light and dark mode are handled by next-themes with zero component-level conditionals. Switch themes once, everything updates.

```colors
Brand blue: #1C73E6 / accent: #58A3FF
Navy text: #002B5B
Success green: #18E4A2
Fonts: Geist (UI), Work Sans (body), Lora (editorial), Geist Mono (code)
```

The `ui/` library is 56 components (Buttons, Dialogs, Dropdowns, Badges, Inputs, DatePickers, Tooltips, Tabs, Comboboxes, and more), all built on **Radix UI primitives** wrapped in Tailwind. Keyboard navigation, focus management, and screen-reader accessibility come with the primitives. I don't maintain that behavior. I own the visual layer on top of it.

> One token file. Every chart, badge, and button in the product reads from it. Changing a brand color is a one-line edit.

The 56-component library meant that every new feature started at a higher floor. Shipping a new applicant detail page meant composing existing primitives, not building new ones. That compounding is what let a single engineer cover the full product surface.

## The Table Pattern That Runs the Whole Platform

The core workflow of the platform is table-driven: applicants, organizations, users, visas, visa criteria. Different data shapes, same interaction model: browse, filter, sort, paginate.

I built a reusable `PaginatedTable` on **TanStack React Table v8** that handles all of it: server-side pagination, debounced search (300ms), multi-filter (status × visa type), column sorting, loading skeletons during fetch, and an `EmptySearchState` for zero results. One abstraction, six different tables across the admin panel.

The investment was front-loaded. Building the first table took time because I was building the pattern, not just the table. Every table after it was a matter of defining typed column definitions and wiring a query hook. The filter logic, pagination, skeleton behavior, and empty states came for free.

---

### List and grid views

The applicant list supports both list and grid mode, toggled via Redux and persisted across sessions. **Framer Motion** staggered animations (`listContainerVariants` / `listCardVariants`) handle the transitions. It's a small detail, but the interface feels considered rather than functional.

## The AI Assessment Experience

Each applicant has a multi-tab profile: Overview, Assessment, Documents, and Next Steps. The Assessment tab was the most technically demanding surface to build the UI around.

When an assessment triggers, the AI scores the applicant across multiple visa categories: O-1A, EB-1A, NIW, and more. This takes time. The wrong UX choice is a spinner and a reload. The platform handles this with SSE: the UI polls at **5-second intervals** and shows an `AssessmentProcessingLoader` while processing runs. The user watches the process happen, not a static loading state.

Once complete:

- Results render as formatted **Markdown prose** via a custom `MarkdownRenderer` (react-markdown + remark-gfm + rehype-highlight)
- A `CriteriaSidebar` shows each scored visa category with pass/fail indicators
- Clicking any criterion opens a `CriterionDetailModal`: full evidence, scoring rationale, per-criterion breakdown
- A `RecommendationsSection` surfaces the top visa paths with reasoning
- A reset flow lets admins re-trigger assessment with updated documents

The SSE approach is a clean fit: the assessment is a one-way stream, the server pushes progress and the client reads it. If the connection drops, the polling interval picks back up. The experience doesn't degrade.

![AI assessment results view](/case-studies/beyondh1b/assesment.png)

> My job was making a complex, long-running AI process feel legible and trustworthy in the UI, not a black box the user just waits on.

---

### Documents and notes

![Documents tab with file management](/case-studies/beyondh1b/documents.png)

The Documents tab handles dropzone uploads (PDF/DOC/DOCX up to 50MB), an S3-backed viewer, and document cards with status tags. The Next Steps tab gives admins a task timeline with a **Monaco editor** for rich-text notes, the same editor I used for the prompt management interface. One integration, two use cases.

## Admin Prompt & Model Controls

I built a full prompt configuration UI at `/prompts`, allowing superadmins to view, edit, and version-manage the AI system prompts that power assessments. Monaco editor for editing. A model selector to switch between inference providers.

This was a deliberate product investment. The team running the platform no longer needs an engineer to tune AI behavior or swap models. They own it directly through the UI I built.

> The interface isn't just a text box. It's the boundary between an engineer's job and a product manager's job. Getting it right moved a whole category of work out of the dev backlog.

## Analytics, Auth, and Everything Else

**Analytics:** The admin dashboard pulls live metrics via **Recharts**: KPI metric cards for users, assessments, and organizations; bar charts for growth over time; pie charts for user type distribution and assessment status; interactive area charts for trend analysis. All charts respond to light/dark mode through the same CSS variable tokens. No per-chart theme logic.

**Auth:** I built the full auth surface: login, signup (individual and organization paths), forgot/reset/set-password. Session state persists via **redux-persist** and syncs across tabs with **redux-state-sync**. A `BroadcastAuthListener` component handles logout propagation across windows: a session timeout on one tab immediately clears every other open session. Most products don't bother with this. It's the kind of detail that defines whether a platform feels production-grade.

**Sidebar:** Context-aware: renders different nav items per role (superadmin, company-admin, employee, applicant) and dynamically injects a Cases sub-menu when inside an applicant route. Role-specific navigation without duplicated layout components.

**Onboarding:** A multi-step firm-onboarding wizard with guarded step progression, React Hook Form + Zod validation, and a `UserTypeHydrator` that resolves the correct post-login destination per role. No user lands in the wrong view after signup.

**Add Candidate modal:** A dual-tab modal: email invite (scoped link) and resume upload (AI parsing + auto-population). The resume path removes the most common manual data-entry bottleneck in high-volume immigration intake.

## What the Numbers Say

- **56-component design system**: consistent, accessible, zero CSS duplication
- **6 table instances**: organizations, applicants, users, visas, visa criteria, assessments, all from one abstraction
- **13 domain-typed interface files**: strict TypeScript throughout, no `any`
- **Full visa assessment lifecycle**: applicant intake to AI-scored, criterion-level results
- **Real-time assessment UX**: SSE progress polling, no full-page refreshes
- **Cross-tab session sync**: auth state propagates instantly across all open windows
- **Multi-tenant architecture**: scoped access across superadmin, firm, and applicant roles with zero layout duplication

## Looking Back

The hardest thing about this project wasn't any single feature. It was maintaining coherence while building alone across a large product surface. Role-based routing, real-time state, multi-file uploads, AI output rendering, and prompt configuration all had to coexist without leaking complexity to the user.

The decisions that held up weren't the clever ones. They were the boring, consistent ones: one token file, one table pattern, one state split rule, primitives-first components. Those decisions are why the team could move fast across the full product surface without the codebase becoming a liability.

> When you own the architecture, you're responsible for the constraints that protect everyone working inside it. The patterns have to enforce consistency so the team doesn't have to think about it.

This project also sharpened how I think about the frontend-AI boundary specifically. The interface isn't just rendering AI output. It's shaping how confidently non-technical users interact with models they don't fully understand. The assessment UX, the prompt editor, the criterion breakdowns, each one is a different answer to the same question: how do you make a black-box process feel legible and trustworthy?

That's a frontend problem. And it's one I'd spent months solving before most teams were asking it.

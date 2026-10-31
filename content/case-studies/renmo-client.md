## The Problem Worth Solving

At Renmo I built two frontends: the internal operations platform and a client-facing web app. This is the second, what Renmo's customers use; the operations platform has its own folder, Renmo Super Admin.

[Renmo Homes](https://renmohomes.com) is a pay-per-month fintech platform for the African market (Ghana-focused) built around one idea: nobody should have to pay for rent, appliances, or a car in a lump sum. The platform covers three financing verticals:

- **Just Pay Monthly**: rent financing. Tenants pay monthly; landlords get paid upfront.
- **Buy Now, Pay Later (BPM)**: financing for personal items and essentials.
- **Drive Now, Pay Later**: car financing with flexible monthly repayments.

I joined in March 2025 as a full stack engineer and became **Tech Lead for the frontend team and the BPM unit** in July 2025, responsible for the codebase, the architectural decisions, and the standard the rest of the team builds to.

*The customer-facing web app: marketing site, listings, applications, verification, payments, and dashboard, for 2,000+ users across Ghana.*

## What This Product Is

Renmo Client is what the end user sees. It's the public face of the platform: the landing page, the listings, the pre-qualification flows, the application process, the dashboard, and the payments experience. Everything the Super Admin manages, this is where it originates.

The tech stack: **Next.js 15, TypeScript, Tailwind CSS, TanStack Query, React Hook Form + Zod, Zustand, Framer Motion, next-intl**, plus integrations with Google OAuth, Google Maps/Places, Mono (bank connect), Mixpanel, face-api.js, and driver.js for guided onboarding.

## The Trust Problem

Fintech products live or die on trust. In Ghana, asking someone to upload their Ghana Card, take a selfie for facial verification, link their bank account via Mono, and authorize an auto-debit. That's a significant ask. Every step of the flow had to communicate safety and legitimacy clearly, or users would drop off before completing a single application.

The decision I kept coming back to was **progressive disclosure over completeness**. The instinct with complex flows is to show everything upfront (all the steps, all the requirements) so users aren't surprised later. The problem is that a six-step list before someone has even started is its own reason to leave.

Instead, each flow surfaces only what's relevant to the current step. Requirements are revealed in context, not as a preamble. Ineligibility is caught early with clear explanations: a user who earns below the GHS 1,500 minimum finds out at the income step, not after uploading three documents. Progress indicators show how far along the user is without showing how far they still have to go.

![Pre-qualification turning down a GHS 1,000 income before any documents are asked for](/case-studies/renmo/client-income-rejection.png)

The other deliberate call was **localization into Twi** with next-intl. Many people in Ghana are more at home in Twi than in formal, financial English, and someone who understands what they're agreeing to is more likely to finish. I built the landlord and agent dashboards in the same app with Twi from the start: listings, verification, payments, leads and referrals all switch language from one setting. The tenant flows are catching up. Today they translate the navigation and actions, and the form labels are next.

> The hardest part of fintech UX isn't the forms. It's convincing someone the forms are worth filling out. Language and pacing are how you do that.

## Verification Flows: The Hard Part

The most technically demanding work on Renmo Client was the multi-step verification system. Each financing type has its own eligibility rules, document requirements, and conditional branching:

- **Rent verification**: income check (minimum GHS 1,500), property details, document upload, guarantor information, repayment plan, auto-debit setup. Steps unlock based on previous completion.
- **Personal items**: income verification, employment details, bank statements, payslips, MoMo records, Ghana Card upload, and selfie capture via **face-api.js** for identity confirmation.
- **Car financing**: similar income and eligibility checks tailored to vehicle financing rules.

![Personal items onboarding flow](/case-studies/renmo/personal-items-onboarding.png)

Each flow uses Zod schemas for validation, with business rules centralized (minimum income, payback period constraints, document type requirements), so the rules live in one place and the error messages are always consistent.

**Mono** handles bank account linking for income verification. **face-api.js** powers the in-browser selfie capture and face detection: no server round-trip, just a camera feed, a detection check, and a confirmed capture. Both integrations had to feel smooth: a clunky KYC step is the easiest way to lose a user at the finish line.

## A Frontend Architecture Built for Growth

The app is structured around four distinct route groups: `(website)`, `(dashboard)`, `(auth)`, `(listings)`, each with its own layout, so the marketing site, user dashboard, and auth flows never share layout logic they don't need.

API access flows through custom **TanStack Query hooks** (`useApplicationQuery`, `usePaymentQuery`, `useListingsQuery`, `useProfileQuery`), so components never manage fetch state directly. **Zustand** handles client-side state for payments and financing flows. **Mixpanel** is wired into key funnel events (landing views, pre-qualify steps, income rejections), so product decisions are backed by data, not guesswork.

One detail worth noting: the dashboard layout only fetches user settings when on relevant routes. It sounds minor, but conditional data loading across a multi-section dashboard meaningfully reduces unnecessary requests at scale.

![Client dashboard](/case-studies/renmo/client-dashboard.png)

## What Shipped

A live, production fintech web app serving **2,000+ users across Ghana**, with a marketing site that converts, three pre-qualification flows, multi-step application and verification, a full user dashboard, and a unified payments experience supporting card, MoMo, USSD, and auto-debit.

Mixpanel is wired into every key funnel event (landing views, pre-qualify completions, income rejections, verification step drop-offs), so the team can see exactly where users fall off and make informed decisions about what to fix next.

Later work on the app's navigation, car financing and income updates contributed to about a 35% rise in user retention. That's the team's estimate, not a controlled test.


---

## Looking Back

The thing I'd do differently is Twi. I built the landlord and agent dashboards with Twi from the start, but the tenant flows were built in English first, and translating a flow after it's built is slower than building it translated. Today those flows switch the navigation and actions but not the form labels. So the people who most need their first language, tenants filling in a financing application, are the last to get it.

Next time, every flow starts translated, even if the second language ships with only a handful of strings.

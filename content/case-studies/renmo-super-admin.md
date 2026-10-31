## The Problem Worth Solving

At Renmo I built two frontends: the internal operations platform and a client-facing web app. This is the first, the platform the company runs on; the client app has its own folder, Renmo Client.

[Renmo Homes](https://renmohomes.com) is a pay-per-month fintech platform for the African market (Ghana-focused) built around one idea: nobody should have to pay for rent, appliances, or a car in a lump sum. The platform covers three financing verticals:

- **Just Pay Monthly**: rent financing. Tenants pay monthly; landlords get paid upfront.
- **Buy Now, Pay Later (BPM)**: financing for personal items and essentials.
- **Drive Now, Pay Later**: car financing with flexible monthly repayments.

I joined in March 2025 as a full stack engineer and became **Tech Lead for the frontend team and the BPM unit** in July 2025, responsible for the codebase, the architectural decisions, and the standard the rest of the team builds to.

*The internal operations platform powering five departments across all three product lines.*

## Confronting the Scale Early

The surface area was significant from the start:

- Five departments (Operations, Finance, Debt Recovery, Marketing, Super Admin), each with their own dashboards, workflows, and access rules
- Six user roles, each seeing a different slice of the product
- Multiple client types (Renmo Retail, Petra, Achieve Payroll, Controller, EVP, EVP Payroll), each needing scoped views
- REST API backend, Power BI embeds, and Google Maps integrations, all wired into one UI layer

The number that still stands out: **270+ page and component files**. Not complexity for its own sake: every file is a real workflow someone depends on daily.

The question I kept asking early on was: *what decisions made now will let us keep shipping fast at file 200?* Everything I built was an answer to that question.

## Translating Design Into Code: Pixel for Pixel

I work closely with Adeyemi, our product designer. My standard for the handoff is simple: the browser should be indistinguishable from the mockup.

That means more than getting the layout right. It means matching spacing, type scales, and color tokens exactly. Preserving the intent behind micro-interactions and hover states. Pushing back when a design decision doesn't hold up in a responsive or data-driven context, and working out the right solution together rather than silently diverging in code.

As Tech Lead, I also set this standard for the rest of the frontend team. PR reviews check against design specs. Component behavior is documented so junior engineers know what "done" looks like. The shared component library exists partly to make pixel-accurate implementation the path of least resistance: the right way is also the easy way.

> Good design work deserves good implementation. Adeyemi shouldn't have to explain the same spec twice.

## The Two Decisions That Defined the Codebase

**Role-based navigation without duplicated logic**

Super Admins see everything. Operations staff see only their department. Finance sees theirs. Debt Recovery sees theirs.

The naive approach (separate layouts per role) leads to the kind of codebase where changing a route means touching five files and hoping you didn't miss one.

Instead, I built a **centralized role and department config** that drives both sidebars dynamically. There are two sidebar components (`SuperAdminSidebar` and `OperationsSidebar`), but both draw from the same route config. A new department or route means editing the config once. Route access is validated at the layout level, so restricted routes don't render at all.

**A table pattern that compounds**

Renmo's operations are table-driven. Rent applicants, BPM applicants, personal item listings, car financing applications, payments, debt due, outstanding balances: each domain has its own data shape, but the interaction is always the same: browse, filter, sort, paginate, export.

I established a shared TanStack Table pattern early: typed column definitions, shared filter and sort controls, consistent pagination, and CSV/XLSX export through a single hook. Loading skeletons and empty states are part of the pattern, not afterthoughts.

Building the first table took time. Building the twentieth was fast. By the time Debt Recovery needed custom date-range filters and multi-format exports, the pattern was proven. I added the columns, wired the query, and it worked.

> This is the kind of investment that doesn't show up in a feature list but defines whether a 270-file codebase stays fast to work in.

## Owning the BPM Unit

![First-time payment flow](/case-studies/renmo/first-time-payment.png)

As Tech Lead for the BPM unit, I built the Buy Now, Pay Later flows end-to-end: application pipeline, listings with full CRUD, client profiles with documents and payment history, per-client payment tracking, and finance-facing approval queues. The same patterns (table skeleton, form system, query hooks) run through all of it. That's what lets three product lines feel like one product to the people using them.

## Building Around What Doesn't Work

Power BI was the original plan for the operations dashboard. It wasn't reliable: embed failures, slow load times, inconsistent rendering. Rather than wait for it to be fixed, I rebuilt the dashboard with **Recharts**: custom charts, real data from our own API, fully under our control. The Power BI integration still exists where it works, but the core dashboard no longer depends on it.

![Operations dashboard rebuilt with Recharts](/case-studies/renmo/operations-dashboard.png)

Along with structured tables, filters and live stat cards, the rebuild cut the time it takes to reach a decision from the dashboard by about 40%, and reporting delays by about 50%. Those are the team's estimates, not controlled tests.

> The best response to a broken dependency isn't patience. It's removing the dependency.

## What Shipped

The platform is live, used daily across five departments and three product lines, and actively maintained and improved by me and the team every day. No architecture rewrites. The patterns established in the first few months are the same ones the team builds from today.

![Marketing dashboard](/case-studies/renmo/marketing-dashboard.png)


---

## Looking Back

The call I'd make differently is Power BI. It was the plan for the operations dashboard, and I trusted it. The embeds failed, loaded slowly and rendered differently from one day to the next, and the people paying for that were the staff who opened the dashboard every morning to decide what to do. Rebuilding it in Recharts on our own API is what fixed it.

What I took from it: own the screens people use every day, and only embed a third-party tool where it failing is cheap.

> The right abstraction isn't the one that's clever. It's the one the next feature fits into without a conversation.

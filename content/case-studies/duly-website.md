## A Studio That Needed to Show Its Work

Duly Technologies is a small software studio in Accra: engineers, designers and product managers building web, mobile and AI software for clients like Renmo Homes, WorkBenefits and AD-Viesta. Its work was good, but nothing outside the team showed it.

In December 2026 I designed and built the new site. Over a week it grew to six pages, twelve client case studies, a working enquiry form, and light and dark themes. It's live at [dulytechnologies.com](https://dulytechnologies.com).

![The home page: a working demo in 14 days, and the circuit drawing itself in](/case-studies/duly/duly-home.png)

## Lead With the Fear

Clients hiring a studio for the first time are mostly afraid of one thing: paying for months before they see anything. So the site opens on the answer to that fear, not on a description of the company: **"Working software in 14 days."** A demo you can click in two weeks, a new one every week after, at a fixed quote.

Every call to action makes the same promise. It's **"Get your plan"**, not "Contact us", on the home page, the industries page, the contact form's button and the banner at the foot of each page.

## One Idea, One Place

The first version said "how we work" twice. A Services section listed Discovery, Development, Testing and Maintenance, and a Process section listed Discover, Design, Build and Launch. Meanwhile nothing answered the two questions buyers ask first: what can you build for me, and do you understand my sector?

So the site got three ideas, each in one place:

- **Services** say what Duly builds: brand, web apps, mobile apps, cloud, custom software and AI agents.
- **Process** says how, in four steps. Testing, code review, security checks and support became a promise under the steps instead of services to buy.
- **Industries** say who it builds for: consumer finance, fintech, payroll and hospitality, each with a link you can send.

![Services: six things Duly builds, one team for all of them](/case-studies/duly/services.png)

![Process: four steps, with what's included in every project underneath](/case-studies/duly/process.png)

## Proof You Can't Fake

The industries section was where the site could most easily lie. Duly wanted to reach sectors it hadn't built for yet, like healthcare. The easy version is a sector page with "trusted by clinics" and a compliance badge. That would be untrue, and for compliance claims it's a legal risk.

So each sector shows its proof by a rule, written as a small function with tests. An industry with real projects shows up to three of them. An industry without any shows the closest real project and offers a scoping call, never a made-up project. If a sector points at a project that no longer exists, the build fails rather than the page showing an empty block.

![Industries: four sectors, each with the projects that prove it](/case-studies/duly/industries.png)

## Twelve Real Projects

The work section is the heart of the site. Each case study is built from the real product, with real screenshots: the Renmo back office, the tenant app, the WorkBenefits coach on WhatsApp, the AD-Viesta fuel coupon system and eight more. Every card leads with one number, the result the client cares about, and then the work behind it.

A project without a write-up would 404 on its page, so a test checks that every project has one, and that no write-up exists without a project.

![Work: each project led by the number its client cares about](/case-studies/duly/work.png)

![A case study page: the brief, the team and the product itself](/case-studies/duly/case-study.png)

## The Form That Can't Lose an Enquiry

An enquiry is the whole point of the site, so the contact form had one rule I wouldn't bend: **a failed send never loses what someone typed**.

- It's a React server action with no page reload, and clear sending, sent and error states.
- Every field is validated on the server, not only in the browser.
- If sending fails, the person sees an error, the form refills with what they wrote, and the email address is right there as a way out.
- A hidden honeypot field catches bots without making people solve a puzzle.

![Contact: budget and timeline as quick picks, and a reply within a working day](/case-studies/duly/contact.png)

## The Look

The brand is engineering: a circuit-board "D", hatched panels and corner brackets like a technical drawing, and one electric blue for anything you can act on. The circuit draws itself in on load and sends pulses along its traces, and the growth chart draws in as it scrolls into view. Motion respects reduced-motion settings, and the site has light and dark themes from the start.

![About: a small team, and a chat that shows clients talking straight to the engineers](/case-studies/duly/about.png)

## Looking Back

I started from a landing page template's sections (problem, platform, workflow, rollout) because they filled the page fast. Most of the week went into replacing them with what buyers actually ask about. Next time I'd start from the visitor's questions and build only the sections that answer them.

> The site's job is to answer a buyer's fear with proof, and to never claim more than the work shows.

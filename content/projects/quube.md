## What Quube Is

Quube is a small software studio, started in 2025 by a team of friends who'd been building together for years before that. It designs and builds websites, web and mobile apps, Windows apps and AI features for growing businesses. This site is its front door, and I built it.

![The Quube home page](/case-studies/quube/quube-home.jpg)

The brief was short: a visitor should understand what Quube does **in under 15 seconds** and feel confident enough to start a conversation. And the site had to sound capable without pretending to be bigger than it is. No "trusted by hundreds", no "award-winning".

The stack: **Next.js 15, React 19, TypeScript, Tailwind CSS v4, Radix UI, Framer Motion, React Hook Form + Zod, Nodemailer**.

## Honest by Design

The most useful decision on the site isn't technical. Every project in the portfolio is labelled **Client**, **Quube Product** or **Concept**, so a visitor always knows what they're looking at. A young studio with a few real clients reads better when it's upfront than when it blurs concept work into client work.

![Selected Work, each project labelled](/case-studies/quube/selected-work.jpg)

The copy follows the same rule. It leads with the problem a business has ("we manage too much with spreadsheets and WhatsApp"), not with React or Next.js. The stack is there for anyone who asks, but it isn't the pitch.

![The five kinds of software Quube builds](/case-studies/quube/services.jpg)

## The Contact Form Is the Product

Everything on the site points to the contact form, so it's the one part with a real backend, and the one I was most careful with:

- **Rate limited**: five submissions per IP every ten minutes, with a `Retry-After` header
- **Validated** with Zod on the server, the same schema the form uses on the client
- **A honeypot field** for bots. A bot that fills it gets a success response and nothing is sent, so it never learns it was caught
- **Header sanitising** on everything that ends up in an email header
- **No false success.** If the email fails to send, the visitor is told, and the enquiry is logged in full so a delivery outage never loses a lead
- **The confirmation email is optional and can't fail the request.** If it bounces, the enquiry still reached Quube

> A contact form that says "thanks!" when the message went nowhere is worse than no form at all.

## Small Things That Add Up

**Motion:** sections fade in through one shared `Reveal` component: 18px of travel over 0.55s, once only. Re-animating on scroll back gets tiring on a long page. Under reduced motion nothing moves at all.

**Images:** a script downscales everything in `public/images` to a 1600px edge before it's committed, and `next/image` serves AVIF or WebP from there. Multi-megabyte originals stay out of the repo and the build.

**Case studies:** each one is data in a single file, rendered by one dynamic page, and the sitemap is generated from the same data.

![How a Quube project runs, in five steps](/case-studies/quube/process.jpg)

## Rewritten as the Studio Changed

Most of the site was built in September and October 2025. It's been rewritten twice since, each time because Quube's idea of itself changed: first around high-converting websites for service businesses, then in 2026 around a focused studio with five kinds of software and clear pricing.

![Pricing, from Starter to Custom](/case-studies/quube/pricing.jpg)

The structure held through both. Services and case studies are data the pages read, so a repositioning meant rewriting copy, not rebuilding pages.

## Looking Back

A studio's own site is an odd client: the brief keeps moving because the business is still finding its shape. What made that manageable was keeping content apart from layout, and treating the one form that brings in work as seriously as any product feature.

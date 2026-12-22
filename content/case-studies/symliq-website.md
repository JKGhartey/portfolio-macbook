## A Studio Site That Looked Like Everyone's

Symliq is a software studio in Accra that builds websites, mobile apps and custom software for growing businesses. I worked with the team in 2024, and in December 2026 I came back to redesign their site as lead for frontend and design.

The old site was a template. It opened on "Building Software Solutions That Drives Growth", listed nine overlapping services, and called Symliq "the ultimate development agency". Swap the logo and it could have been any studio's. The new site replaced it in December 2026 and is live at [symliq.com](https://symliq.com).

**Before:** the old symliq.com.

![Before: a generic agency hero on Symliq's teal](/case-studies/symliq/before-home.png)

![Before: a services row and a stock "ultimate development agency" claim](/case-studies/symliq/before-services.png)

## Details You Remember

A template site is forgettable because nothing on it is particular to the company. I gave Symliq's page a handful of details that are its own, and used them everywhere:

- **Headings flip in on split-flap tiles**, like a departure board. The hero loops through what Symliq builds: a website, a mobile app, a web app, a web shop, a business.
- **Numbers read out on seven-segment digits.**
- **Status LEDs pulse** in each section's label, and the navbar's green light says Symliq is open for new projects.
- **The main button is a physical key.** It sits raised on a hard ledge and sinks when you press it.

I kept the teal from the old site, so the brand stayed familiar while everything around it changed.

**After:** the new home page.

![After: "We turn your idea into a business", with a client portal below it](/case-studies/symliq/symliq-home.png)

## Saying What Symliq Does

The copy got the same treatment as the visuals: plain promises instead of agency phrases. "Building Software Solutions That Drives Growth" became **"We turn your idea into a business."** The nine services became one promise: one team for the whole build, so a client doesn't have to juggle three suppliers.

The hero's mock client portal makes the same point without words: a sprint at 68%, the next demo on Friday at 10:00, and a build already live on staging. It shows what working with Symliq looks like before anyone has to read about it.

![Services: one team for web, mobile and design, each with the product it makes](/case-studies/symliq/services.png)

![Mobile apps and UI/UX design, each card showing real screens](/case-studies/symliq/services-mobile-design.png)

## Motion With a Way Out

The page moves with the scroll. Sections slide over the one above on a slope, feature cards stack and shade under each other, and the tech-stack tiles dock around a hub. That much motion has to be safe to switch off:

- **Every scroll and looping animation has a reduced-motion state** that shows the finished layout, not a frozen frame halfway through.
- **The split-flap heading is hidden from screen readers**, which get the whole sentence as text instead of letters flipping one at a time.
- **The tech stack opens on keyboard focus**, not only on hover, so it's reachable without a mouse.

![The tech stack: tools docked around a hub, each opening on hover or focus](/case-studies/symliq/stack.png)

![Process: four steps, each shown as the thing it produces](/case-studies/symliq/process.png)

## A System, Not a Page

I wrote the design down as a system as I built it, so the next person can extend the site without breaking it: three typefaces with fixed jobs, a single accent colour, and named rules.

- **One accent.** Teal is the only highlight colour. Green and coral appear only as status, meaning up or down, never as decoration.
- **Contrast checked, not guessed.** White on Symliq's teal is 4.7:1. That's fine for buttons and big text but too low for small muted text, so dark sections sit on a deeper teal where muted text still passes.
- **Hide, don't shrink.** On phones, dense sections drop their secondary pieces rather than squeezing everything smaller.

By the end of the week I'd moved every section's custom CSS into Tailwind utilities, so the styles live next to the markup they belong to.

![Work: each project opens on the problem it solved](/case-studies/symliq/work.png)

![About: one team, from first workshop to long after launch](/case-studies/symliq/about.png)

![Contact: a short form, and what happens after you send it](/case-studies/symliq/contact.png)

## Looking Back

I built more than the page needed. There was a mega-menu drawer with a power-button key, and a "signals" section of live-looking status panels. Both were fun to make, and I took both out again: neither helped a visitor get to the work or decide to get in touch. Now I build the sections that carry the story first, and add the flourishes only if the page still feels thin.

Writing the rules down early made decisions easy. Once the page had its few signature details, most choices answered themselves: a number became a seven-segment readout, a button became a key, and a new colour got a no.

> A short list of rules is mostly a fast way to say no.

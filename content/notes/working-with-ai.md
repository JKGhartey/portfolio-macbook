AI writes a lot of the code in my repos now. That made me more particular about engineering, not less. An agent does what the codebase and its instructions let it do, so most of my work moved to those two things, and to checking the result like a real user would.

## The rules I give agents

Every repo I work in has an instructions file the agent reads before it touches anything. The rules in mine are the ones I'd give a new teammate:

- **One file, one job.** A component renders one thing. Dragging, resizing and keyboard handling each get their own file. Past 400 lines, find the seam before adding more.
- **Pure logic gets a test.** Maths, parsing and state transitions go in plain modules with a test beside them. This site's Genie maths, window resizing and calendar slots all live that way.
- **Root cause before a fix.** A bug report names a symptom. The agent has to find where the problem actually starts, and fix it once there, not in every place it shows up.
- **Don't over-split.** No one-line files and no wrappers that only pass props through. A split should make each file easier to read.

Agents follow rules like these far more consistently than they follow taste. So I write the taste down. For this site, that's DESIGN.md: the brief my agents build from and the one I review them against. Open Cursor in the Dock to read it next to the code.

## Agents as QA testers

The bigger change for me wasn't writing code. It was testing. I use browser agents (Playwright, Claude in Chrome, Codex in Chrome, and lately Aside, a browser I've been trying for exactly this) to use an app the way a customer would. They click through a flow, fill in the forms, and tell me where it broke.

That matters most when a flow involves several people. At Renmo, one application moves through a client, an admin and a verification officer in three different apps. Testing that by hand means logging in and out as each of them, again and again. An agent playing each role in turn doesn't get tired of that. It lists the bugs and the broken handoffs, we fix them together, and it runs the flow again.

## Agents writing the manual

Once a flow runs cleanly, the agent has just used every screen in it. That's exactly what you need to write a user manual, so I have it write one from the run. It's not the final word, but it's a far better first draft than a blank page, and it matches what the product actually does today.

## What I still do by hand

- **Deciding what to build.** An agent will happily build anything I describe. Picking what's worth building, and what to cut, is still my call.
- **Anything that's a fact about me or a client.** Dates, job titles, team names and numbers come from me, not from the agent's best guess.
- **How it feels.** I tune the springs, the timings and the spacing by eye, on a real screen. An agent can tell me a test passes. It can't tell me a window feels heavy.
- **Reading the diff.** Nothing ships that I haven't read. If I can't explain a change, it doesn't go in.

## Where it goes wrong

- **It fills gaps with confidence.** Ask for a case study and it will write one, including the dates. On this site the Papermap write-up said I joined in October 2024 while my CV said January 2025. It took reading both side by side to catch it.
- **It trusts the wrong check.** I regenerated an icon and the browser kept showing the old one. The agent fetched the file, got the new image and called it fixed. The dev server was still handing browsers a cached copy, and only a check that asked the way a browser does showed it.
- **It writes like an AI.** Em dashes, "seamless", "robust", three adjectives where one would do. I've banned the em dash outright, and I still read every line of copy out loud before it ships.
- **It over-builds.** Ask for a small fix and you can get a new abstraction, a config option and a helper nobody else will call. Most of my review comments are some version of "do less".

The pattern is the same every time: the agent is fast and sure of itself, and being sure isn't the same as being right. My job is to be the one who checks.

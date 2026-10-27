AI writes a lot of the code in my repos now. That made me more particular about engineering, not less. An agent does what the codebase and its instructions let it do, so most of my work moved to those two things, and to checking the result like a real user would.

## The rules I give agents

Every repo I work in has an instructions file the agent reads before it touches anything. The rules in mine are the ones I'd give a new teammate:

- **One file, one job.** A component renders one thing. Dragging, resizing and keyboard handling each get their own file. Past about 300 lines, find the seam before adding more.
- **Pure logic gets a test.** Maths, parsing and state transitions go in plain modules with a test beside them. This site's Genie maths, window resizing and calendar slots all live that way.
- **Root cause before a fix.** A bug report names a symptom. The agent has to find where the problem actually starts, and fix it once there, not in every place it shows up.
- **Don't over-split.** No one-line files and no wrappers that only pass props through. A split should make each file easier to read.

Agents follow rules like these far more consistently than they follow taste. So I write the taste down.

## Agents as QA testers

The bigger change for me wasn't writing code. It was testing. I use browser agents (Playwright, Claude in Chrome, Codex in Chrome, and lately Aside, a browser I've been trying for exactly this) to use an app the way a customer would. They click through a flow, fill in the forms, and tell me where it broke.

That matters most when a flow involves several people. At Renmo, one application moves through a client, an admin and a verification officer in three different apps. Testing that by hand means logging in and out as each of them, again and again. An agent playing each role in turn doesn't get tired of that. It lists the bugs and the broken handoffs, we fix them together, and it runs the flow again.

## Agents writing the manual

Once a flow runs cleanly, the agent has just used every screen in it. That's exactly what you need to write a user manual, so I have it write one from the run. It's not the final word, but it's a far better first draft than a blank page, and it matches what the product actually does today.

## What I still do by hand

*To be filled in by me.*

## Where it goes wrong

*To be filled in by me.*

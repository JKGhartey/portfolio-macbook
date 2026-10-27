A first-time visitor gets a message from me in the top-right corner, like a Mac notification. Each one points to the next thing worth seeing: who I am, the Renmo story, how I work with AI, then an offer to talk. The rule I started from was that nothing gets in the way. No welcome screen, no overlay, nothing you have to dismiss before you can use the desktop.

## A trail, not a timer

Only the first banner runs on a clock, two seconds after the page loads. Every other banner waits for you to finish something. Finishing the About window offers the Renmo story. Finishing the Renmo story offers more work or the AI note. Ignore a banner, or press Later, and the trail stops for that visit. It never comes back to nag.

The trail itself is plain data in `lib/tour.ts`, with no React in it. A `Tour` is three things: whether the trail has ended, which banners have shown, and which stops are done. `finish(tour, stop)` takes a finished stop and returns the next banner, or none. That makes the rules easy to test without a browser:

```
finish(START, "about")  → banner "renmo"
finish(START, "projects")  → nothing, until "See more work" has shown
```

Stops can be finished in any order, because the desktop files open the same windows. If you read the Renmo story before About, finishing About skips straight past "Open Renmo" to the next banner. A banner never points you back at something you've already read.

## What "finished" means

A window counts as finished in one of three ways:

- **You close it.** The hook keeps the previous list of windows and compares it with the new one. Anything that has disappeared was closed.
- **You scroll to the end.** Every window's content sits in a `display: contents` wrapper with `onScrollCapture`. Scroll events don't bubble, but they do pass through the capture phase, so one listener per window sees any scroll inside it. Reaching within 80px of the bottom counts, but only if you actually scrolled. A code block scrolling sideways doesn't.
- **It doesn't scroll, and you've had it in front for 10 seconds.** About usually fits in its window, so there's nothing to scroll to the end of.

## Never stealing focus

A notification that grabs the keyboard while you're typing in Terminal would be worse than no notification. The banner never calls `focus()`. Its buttons can be reached with Tab like anything else, and that's all. It sits in a live region that's always mounted, so a screen reader announces each banner as it arrives without moving you anywhere.

It slides away after 8 seconds of being seen. The timer waits while the pointer is on it, while something inside it has focus, and while the tab is in the background. Dragging a window re-renders the whole desktop, so the timer reads the dismiss callback through a ref rather than restarting on every frame.

## Only when someone is looking

A lot of people open a link from LinkedIn into a background tab and get to it later. If the first banner fired on load, it would time out before anyone saw it. So it waits until the tab is actually visible, and only then starts its two seconds. The browser remembers the visit when the banner shows, not when the page loads.

The trail itself is saved for the tab in `sessionStorage`, next to the open windows. A refresh brings the windows back, so it has to bring the trail back too. Otherwise a restored window could fire a banner after you'd already said Later.

## A bug a review caught

The first version kept the banner's hover state in a component that never unmounted. Click "Start here" and the banner disappears under the pointer, so it never gets a `pointerleave`. As far as the component knew, the pointer was still on it, and every banner after that one stayed on screen forever. Each banner is now its own component, keyed by its id, so it starts with fresh state.

## What I'd do differently

The 10-second rule asks whether anything inside a window can scroll by comparing each element's scroll height with its height. That also catches elements that hide their overflow and never scroll. It hasn't misfired yet, but checking the computed `overflow-y` would make it exact.

Every animation on this desktop can be grabbed and turned around mid-flight. A window that's still opening can be dragged. Clicking a window's Dock icon while it's minimizing sends it back from wherever it got to. On the phone, an app you're closing can be caught halfway and pushed back open. None of them waits for the last animation to finish first.

## Springs, not durations

Animations here are springs, not timed tweens. A tween has a start, an end and a clock. Interrupt it and you have two bad choices: snap to the new target, or start a fresh tween from zero velocity, which shows up as a hitch. A spring only knows where it's going and how fast it's moving now. Give it a new target mid-flight and it keeps its current velocity and curves toward the new one.

So the whole site uses four spring tokens (`lib/springs.ts`):

```
default   bounce 0    0.35s
snappy    bounce 0    0.25s
move      bounce 0    0.4s
momentum  bounce 0.2  0.35s
```

Only `momentum` bounces, and only after a gesture that actually carried momentum: a flick, a swipe or a Dock launch. A window opening on its own has no reason to wobble.

## Motion values carry the state

Window position and size are motion values, not React state. Zoom calls `animate(x, target.x, spring.move)` on each one. If you zoom again before it settles, the new `animate` starts from the value and velocity the old one left behind. React doesn't re-render on every frame, so there's nothing to reconcile mid-flight.

## Gestures hand over their velocity

The iPhone shell is where this pays off most. An open app is driven by a single `progress` value, from 0 (shrunk onto its icon) to 1 (full screen). Swiping the home indicator sets `progress` 1:1 with your finger. When you let go, the finger's velocity goes straight into the spring:

```
animate(progress, 0, { ...spring.momentum, velocity })
```

Velocity decides first and position second. A fast upward flick closes the app even if it has barely moved. A slow drag released before the app has shrunk past three-quarters springs back open. That's how iOS behaves, and it's why a gesture feels like it's connected to the thing it moves.

## What I'd do differently

The Genie minimize is the one exception. It's a timed tween over `p`, so reversing it keeps the position but drops the velocity. That's fine at 0.5s, but it's the one animation on the site you can feel restart. Driving `p` with a spring would fix it.

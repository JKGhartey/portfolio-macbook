macOS's Genie effect pours a window into its Dock icon like liquid going into a funnel. In a browser you can't mesh-warp a live DOM element, so the trick is to fake the mesh.

## Strips

When a window minimizes, `lib/genie.ts` clones it into 12–24 copies. Each copy is clipped to one horizontal strip of the window. Every strip gets its own transform, so the window as a whole can bend even though each piece stays flat.

## Two S-curves

The window's shape at progress `p` comes from two curves running from its top edge down to the Dock icon. The left and right edges ease along a smoothstep, so they pinch toward the icon's width as they get closer to it.

The timing is staggered. The bottom edge starts heading for the Dock first (0–60% of the way), while the top edge waits and then slides down the funnel (25–100%). The overlap is what makes it read as one fluid motion and not two separate steps.

## A quad per strip

Each strip ends up as a trapezoid: its top edge at one height of the funnel, its bottom edge at a slightly narrower one. CSS can draw any quadrilateral with a single `matrix3d`, using Heckbert's square-to-quad projection. That's about 20 lines of arithmetic per frame, per strip. Neighbouring strips share their edge points, so the outline stays continuous, and each one is 1px taller than it needs to be so no hairline seams show.

## Making the clones behave

Clones are frozen pictures, so a few things need care:

- `cloneNode` drops scroll positions, so the scrolled elements are noted first and restored on every copy.
- Backdrop blurs and running CSS animations are turned off inside the overlay. One drop shadow on the overlay bends with the whole window.
- The overlay is `inert` and `aria-hidden`. Screen readers never see 24 copies of a window.

## The cost

Every strip is a full clone, about 2ms each in a dev build. That's why the count is capped at 24: enough for smooth curves, and still under about three frames before the first one draws. If windows got much heavier, the next step would be to rasterize once to a canvas or a WebGL mesh and warp that.

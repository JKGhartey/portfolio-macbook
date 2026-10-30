# Cuts Duo out of a screenshot of the real Duolingo iOS widget for the desktop widget (components/macos/duolingo-widget.tsx).
# Run: python3 -I scripts/cut-duo.py <screenshot.png> public/widgets/duo-<pose>.png [sky|red]
# Expects the widget cropped square with a transparent surround, like the first one (360x360, card at 16..344).
# sky (default): the half-asleep Duo peeking in bottom-right over the blue sky, which is keyed out.
# red: the "Save your streak!" Duo dabbing bottom-left over the dark red gradient, which is keyed out.
# Either way Duo then sits on the site's own gradient.
import sys

from PIL import Image

src, out = sys.argv[1], sys.argv[2]
mode = sys.argv[3] if len(sys.argv) > 3 else "sky"
im = Image.open(src).convert("RGBA")
# Scale boxes and points from the 360px reference to this screenshot's size
k = im.width / 360


def scaled(*vs):
    return tuple(round(v * k) for v in vs)


def sky(r, g, b, a, _x, _y):
    d = b - max(r, g)
    # Sky is bright and blue-dominant. Duo's pupils are dark navy, so blue alone isn't enough.
    sky = min(1.0, max(0.0, (d - 8) / 30)) * min(1.0, max(0.0, (b - 170) / 40))
    if sky >= 1:
        return (0, 0, 0, 0)
    if sky > 0:
        # Edge pixel: drop the alpha and pull the sky's blue back out of the colour
        return (r, g, int(max(0, min(255, b - sky * d))), int(a * (1 - sky)))
    return (r, g, b, a)


def red(r, g, b, a, _x, y):
    # The red only changes top to bottom, so compare each pixel with its row's background, read from the strip right of
    # Duo (stopping above the card's rounded corner). Edges keep their colour: they land on the same red in the widget.
    bg = im.getpixel(scaled(316, min(y, 324)))
    d = max(abs(r - bg[0]), abs(g - bg[1]), abs(b - bg[2]))
    return (r, g, b, int(a * min(1.0, max(0.0, (d - 6) / 30))))


# The crop starts below the caption, so none of its text comes along
box, key = {"sky": ((96, 168, 344, 344), sky), "red": ((16, 160, 312, 344), red)}[mode]
y0 = scaled(*box)[1]
duo = im.crop(scaled(*box))
px = duo.load()
w, h = duo.size
for y in range(h):
    for x in range(w):
        px[x, y] = key(*px[x, y], x, round((y0 + y) / k))
duo.save(out, optimize=True)
print(out, duo.size)

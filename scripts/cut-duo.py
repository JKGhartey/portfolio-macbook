# Cuts Duo out of a screenshot of the real Duolingo iOS widget for the desktop widget (components/macos/duolingo-widget.tsx).
# Run: python3 -I scripts/cut-duo.py <screenshot.png> public/widgets/duo-<pose>.png
# Expects the widget cropped square with a transparent surround, like the first one (360x360, card at 16..344).
# Crops the bottom-right, then keys out the bright blue sky so Duo sits on the site's own gradient.
import sys

from PIL import Image

src, out = sys.argv[1], sys.argv[2]
im = Image.open(src).convert("RGBA")
# Scale the crop box from the 360px reference to this screenshot's size
k = im.width / 360
duo = im.crop(tuple(round(v * k) for v in (96, 168, 344, 344)))
px = duo.load()
w, h = duo.size
for y in range(h):
    for x in range(w):
        r, g, b, a = px[x, y]
        d = b - max(r, g)
        # Sky is bright and blue-dominant. Duo's pupils are dark navy, so blue alone isn't enough.
        sky = min(1.0, max(0.0, (d - 8) / 30)) * min(1.0, max(0.0, (b - 170) / 40))
        if sky >= 1:
            px[x, y] = (0, 0, 0, 0)
        elif sky > 0:
            # Edge pixel: drop the alpha and pull the sky's blue back out of the colour
            px[x, y] = (r, g, int(max(0, min(255, b - sky * d))), int(a * (1 - sky)))
duo.save(out, optimize=True)
print(out, duo.size)

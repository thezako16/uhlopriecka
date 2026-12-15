# Generates PWA icons (gradient + rectangle with diagonal). Run from repo root.
from PIL import Image, ImageDraw
import os
S = 1024
img = Image.new("RGB", (S, S))
px = img.load()
c1 = (10, 132, 255); c2 = (94, 92, 230)
for y in range(S):
    for x in range(S):
        t = (x + y) / (2 * S - 2)
        px[x, y] = tuple(int(c1[i] + (c2[i] - c1[i]) * t) for i in range(3))
d = ImageDraw.Draw(img, "RGBA")
x0, y0, x1, y1 = 232, 332, 792, 692
d.rounded_rectangle((x0 + 10, y0 + 14, x1 + 10, y1 + 14), radius=60, fill=(0, 0, 0, 50))
d.rounded_rectangle((x0, y0, x1, y1), radius=60, outline=(255, 255, 255, 255), width=34)
d.line((x0 + 40, y1 - 40, x1 - 40, y0 + 40), fill=(255, 255, 255, 255), width=34)
for (cx, cy) in ((x0 + 40, y1 - 40), (x1 - 40, y0 + 40)):
    d.ellipse((cx - 34, cy - 34, cx + 34, cy + 34), fill=(255, 255, 255, 255))
os.makedirs("icons", exist_ok=True)
for name, sz in (("apple-touch-icon.png", 180), ("icon-192.png", 192), ("icon-512.png", 512)):
    img.resize((sz, sz), Image.LANCZOS).save("icons/" + name, optimize=True)

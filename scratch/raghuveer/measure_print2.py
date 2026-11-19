"""Structural measurement of the prepared raghuveer print copy."""
from PIL import Image

im = Image.open('assets/frames/raghuveer.jpg').convert('RGB')
W, H = im.size
px = im.load()


def cls(c):
    r, g, b = c
    if all(v >= 245 for v in c):
        return 'white'
    if r >= 232 and g >= 222 and b >= 190 and r - b >= 10:
        return 'cream'
    if r >= 90 and r >= g * 1.35 and r >= b * 1.25 and g < 120:
        return 'crimson'
    if r >= 140 and g >= 105 and b < 140 and r >= b + 40:
        return 'gold'
    if r < 90 and g < 90 and b < 90:
        return 'dark'
    return 'other'


def runs(seq, label):
    out = []
    start = None
    prev = None
    for i, c in seq:
        k = cls(c)
        if k != prev:
            if prev is not None:
                out.append((prev, start, i - 1))
            start, prev = i, k
    out.append((prev, start, seq[-1][0]))
    print(label)
    for k, a, b in out:
        if b - a >= 1:
            print(f'  {k:8s} {a:4d}-{b:4d}  ({b-a+1:4d}px, {(b-a+1)/2:.1f} CSS)')


# mid-height left/right edges
runs([(x, px[x, 1123]) for x in range(0, 240)], 'y=1123 left')
runs([(x, px[x, 1123]) for x in range(W - 240, W)], 'y=1123 right')
# top/bottom at x=150 (clear of emblem and oval)
runs([(y, px[150, y]) for y in range(0, 220)], 'x=150 top')
runs([(y, px[150, y]) for y in range(H - 220, H)], 'x=150 bottom')
# top centre: emblem reach; bottom centre: rule
runs([(y, px[794, y]) for y in range(0, 560)], 'x=794 top (emblem)')
runs([(y, px[794, y]) for y in range(H - 320, H)], 'x=794 bottom')

# --- bright neutral region in the top-right quadrant (photo opening) --------
best = None
pixels = []
for y in range(180, 620):
    for x in range(950, 1380):
        c = px[x, y]
        if all(v >= 235 for v in c) and max(c) - min(c) <= 10:
            pixels.append((x, y))
if pixels:
    xs = [p[0] for p in pixels]
    ys = [p[1] for p in pixels]
    print(f'bright-neutral bbox x {min(xs)}-{max(xs)} y {min(ys)}-{max(ys)}  count {len(pixels)}')

# coarse grid around the supposed opening
print('grid x1050-1320 step 15, y150-520 step 20')
for y in range(150, 521, 20):
    row = ''.join(
        {'white': 'W', 'cream': 'c', 'crimson': 'R', 'gold': 'G', 'dark': 'k', 'other': '.'}[cls(px[x, y])]
        for x in range(1050, 1321, 15)
    )
    print(f'{y:4d} {row}')

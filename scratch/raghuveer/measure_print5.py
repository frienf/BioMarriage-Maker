"""Row-level border structure and ornament extents (bands)."""
from PIL import Image

im = Image.open('assets/frames/raghuveer.jpg').convert('RGB')
W, H = im.size
px = im.load()


def lum(c):
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]


def kind(c):
    r, g, b = c
    if r >= 244 and g >= 238 and b >= 225:
        return 'paper'
    if r >= 225 and g >= 208 and b >= 178:
        return 'field'
    if r >= 95 and r >= g * 1.35 and r >= b * 1.15 and g < 120:
        return 'crimson'
    if r >= 120 and g >= 90 and b < 150 and r >= b + 30:
        return 'gold'
    if lum(c) < 90:
        return 'dark'
    return 'mid'


def runs(y, x0, x1, label):
    seq = [(x, px[x, y]) for x in range(x0, x1, 2)]
    out = []
    prev = None
    start = None
    for x, c in seq:
        k = kind(c)
        if k != prev:
            if prev is not None:
                out.append((prev, start, x - 2))
            start, prev = x, k
    out.append((prev, start, seq[-1][0]))
    print(f'{label} y={y}: ' + '  '.join(f'{k} {a}-{b}' for k, a, b in out if b - a >= 2))


for y in (700, 900, 1000, 1100, 1200, 1300, 1400, 1600, 1800, 2000, 2100, 2140):
    runs(y, 0, 320, 'L')
print()
for y in (700, 900, 1000, 1100, 1200, 1300, 1400, 1600, 1800, 2000, 2100, 2140):
    runs(y, W - 320, W, 'R')


def strong(c):
    return lum(c) < 195


def band(x0, x1, y0, y1, label, direction):
    rng = range(y1, y0, -1) if direction == 'up' else range(y0, y1)
    for y in rng:
        for x in range(x0, x1, 2):
            if strong(px[x, y]):
                print(f'{label}: first strong at {x},{y} (CSS {x/2:.0f},{y/2:.0f})')
                return
    print(f'{label}: none')


band(300, 1100, 100, 760, 'emblem lowest', 'up')
band(100, 620, 1700, 2160, 'BL sunburst highest', 'up')
band(700, 1000, 1700, 2160, 'bottom centre highest', 'up')
band(1000, 1500, 1700, 2160, 'BR sunburst highest', 'up')
band(80, 300, 600, 2160, 'left band highest', 'down')
band(1290, 1510, 600, 2160, 'right band highest', 'down')

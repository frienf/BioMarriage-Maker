"""Targeted probes: oval rim, border inner edges, ornament extents."""
from PIL import Image

im = Image.open('assets/frames/raghuveer.jpg').convert('RGB')
W, H = im.size
px = im.load()


def lum(c):
    return round(0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2])


def crimson(c):
    r, g, b = c
    return r >= 90 and r >= g * 1.35 and r >= b * 1.2 and g < 115


def cream(c):
    r, g, b = c
    return r >= 228 and g >= 218 and b >= 186 and r - b >= 8


def bright(c):
    return all(v >= 236 for v in c) and max(c) - min(c) <= 12


minx, miny, maxx, maxy = 1134, 272, 1376, 607
cx, cy = (minx + maxx) // 2, (miny + maxy) // 2

print(f'oval centre print {cx},{cy}')

for side, x0, step in (('left', minx, -1), ('right', maxx, 1)):
    x = x0
    vals = []
    for i in range(60):
        vals.append(px[x, cy])
        x += step
    print(f'--- {side} of opening at y={cy}')
    for i in range(0, 40, 1):
        print(f'  +{i:2d} p={x0 + step*i:4d} {vals[i]} lum={lum(vals[i])}')

print('--- down from opening bottom at x=cx')
for i in range(0, 60):
    c = px[cx, maxy + i]
    print(f'  +{i:2d} p={maxy + i:4d} {c} lum={lum(c)}')

print('--- up from opening top at x=cx')
for i in range(0, 40):
    c = px[cx, miny - i]
    print(f'  +{i:2d} p={miny - i:4d} {c} lum={lum(c)}')


def inner_edges(y):
    """First cream run of 24 px after the first crimson pixel on each side."""
    out = []
    for start, step, limit in ((0, 1, 400), (W - 1, -1, 400)):
        x = start
        while abs(x - start) < limit and not crimson(px[x, y]):
            x += step
        if abs(x - start) >= limit:
            out.append(None)
            continue
        run = 0
        while abs(x - start) < limit + 300:
            if cream(px[x, y]):
                run += 1
                if run == 24:
                    out.append(x - step * 23)
                    break
            else:
                run = 0
            x += step
        else:
            out.append(None)
    return out


print('--- inner cream edges (CSS insets)')
worst_l = (0, 0)
worst_r = (W, 0)
for y in range(600, 2160, 10):
    l, r = inner_edges(y)
    if l is None or r is None:
        print('  none at', y)
        continue
    if l > worst_l[0]:
        worst_l = (l, y)
    if r < worst_r[0]:
        worst_r = (r, y)
print(f'worst left  print {worst_l[0]} ({worst_l[0]/2:.1f} CSS) at y {worst_l[1]}')
print(f'worst right print {worst_r[0]} ({(W-1-worst_r[0])/2:.1f} CSS inset) at y {worst_r[1]}')


def lowest_strong(x0, x1, y0, y1):
    for y in range(y1, y0, -1):
        for x in range(x0, x1, 1):
            if lum(px[x, y]) < 200:
                return x, y
    return None


print('emblem lowest strong (x300-1100, y100-700):', lowest_strong(300, 1100, 100, 700))
print('oval frame lowest strong (x1100-1450, y600-900):', lowest_strong(1100, 1450, 600, 900))
print('sunburst BL topmost strong (x60-560, y1600-2160):', lowest_strong(60, 560, 1600, 2160))
print('sunburst BR topmost strong (x1050-1530, y1600-2160):', lowest_strong(1050, 1530, 1600, 2160))

# topmost: scan upward from the lower bound
def highest_strong(x0, x1, y0, y1):
    for y in range(y0, y1, 1):
        for x in range(x0, x1, 1):
            if lum(px[x, y]) < 200:
                return x, y
    return None


print('bottom-band highest strong BL (x60-560, y1700-2160):', highest_strong(60, 560, 1700, 2160))
print('bottom-band highest strong BR (x1050-1530, y1700-2160):', highest_strong(1050, 1530, 1700, 2160))

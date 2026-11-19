"""Raghuveer: final text-box limits and palette."""
from PIL import Image
from statistics import median

im = Image.open('assets/frames/raghuveer.jpg').convert('RGB')
W, H = im.size
px = im.load()


def lum(c):
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]


def cream(c):
    r, g, b = c
    return r >= 228 and g >= 216 and b >= 186 and r - b >= 8


# --- emblem: non-cream, non-crimson ink in the head zone, left of the oval ---
xs, ys = [], []
for y in range(70, 700):
    for x in range(360, 1080):
        c = px[x, y]
        if lum(c) < 190 and not cream(c):
            xs.append(x)
            ys.append(y)
print(f'emblem ink bbox CSS x {min(xs)/2:.1f}-{max(xs)/2:.1f} y {min(ys)/2:.1f}-{max(ys)/2:.1f}')

# --- bottom ornaments: highest non-cream pixel inside the text columns ------
for lo, hi in ((72, 713), (80, 705)):
    top = None
    for y in range(1750, H):
        if any(not cream(px[x, y]) for x in range(lo * 2, hi * 2)):
            top = y
            break
    print(f'bottom ornament top inside CSS x {lo}-{hi}: y {top/2:.1f}')

# --- corridor worst case down to the bottom ornament ------------------------
print('== corridor per 10 CSS px ==')
worst = (0, 794, 0)
for cy in range(440, 951, 10):
    y = cy * 2
    best = (0, 0, 0)
    run = 0
    for x in range(0, W):
        if cream(px[x, y]):
            run += 1
            if run > best[0]:
                best = (run, x - run + 1, x)
        else:
            run = 0
    n, a, b = best
    worst = (max(worst[0], a), min(worst[1], b), max(worst[2], b - a))
    print(f'  y {cy}: {a/2:6.1f}-{b/2:6.1f}')

print(f'worst corridor left {worst[0]/2:.1f}  right inset {(W-1-worst[1])/2:.1f}')

# --- palette ---------------------------------------------------------------
def med(points):
    return tuple(round(median(p[i] for p in points)) for i in range(3))


border = [px[x, y] for y in range(700, 2000, 7) for x in range(61, 76, 2)]
print('border median', med(border), '#%02X%02X%02X' % med(border))
line = [px[x, y] for y in range(700, 2000, 5) for x in range(108, 114)]
print('inner gold median', med(line), '#%02X%02X%02X' % med(line))
field = [px[x, y] for y in range(1200, 1900, 7) for x in range(400, 1300, 7) if cream(px[x, y])]
print('field median', med(field), '#%02X%02X%02X' % med(field))
body = [px[x, y] for y in range(1200, 1900, 4) for x in range(300, 1400, 4) if not cream(px[x, y])]
print('body non-cream brightest', max(body, key=lum), 'darkest', min(body, key=lum))
print('body non-cream median', med(body))

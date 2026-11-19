"""Final geometry + colour pass on assets/frames/raghuveer.jpg (2 print px = 1 CSS px)."""
from PIL import Image
from statistics import median

im = Image.open('assets/frames/raghuveer.jpg').convert('RGB')
W, H = im.size
px = im.load()


def lum(c):
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]


def is_crimson(c):
    r, g, b = c
    return r >= 95 and r >= g * 1.32 and r >= b * 1.15 and g < 125


def is_ornament(c):
    """Anything clearly not the cream text field."""
    r, g, b = c
    if r >= 232 and g >= 219 and b >= 190 and r - b >= 8:
        return False
    return True


def scan_rows(y0, y1, x0=0, x1=W):
    return [(y, sum(1 for x in range(x0, x1, 2) if is_crimson(px[x, y]))) for y in range(y0, y1)]


print('== horizontal border bands (rows with >40% crimson) ==')
for label, y0, y1 in (('top', 0, 200), ('bottom', H - 200, H)):
    hits = [y for y, n in scan_rows(y0, y1) if n > (W / 2) * 0.4]
    print(label, (min(hits), max(hits)) if hits else None,
          f'CSS {(min(hits)/2):.1f}-{(max(hits)/2):.1f}' if hits else '')

print('== vertical border bands (cols with >30% crimson) ==')
cols = []
for x in range(0, 200):
    n = sum(1 for y in range(300, 2000, 2) if is_crimson(px[x, y]))
    if n > (1700 / 2) * 0.3:
        cols.append(x)
print('left', (min(cols), max(cols)) if cols else None, f'CSS {min(cols)/2:.1f}-{max(cols)/2:.1f}' if cols else '')
cols = []
for x in range(W - 200, W):
    n = sum(1 for y in range(300, 2000, 2) if is_crimson(px[x, y]))
    if n > (1700 / 2) * 0.3:
        cols.append(x)
print('right', (min(cols), max(cols)) if cols else None, f'CSS {min(cols)/2:.1f}-{max(cols)/2:.1f}' if cols else '')

print('== margins to the drawn border (CSS) ==')
print('left', min(cols) / 2 if cols else '?')

# --- emblem bbox: strong ink in the centre-top, above y=560 print ------------
xs, ys = [], []
for y in range(60, 700):
    for x in range(200, 1120):
        if lum(px[x, y]) < 175 and not is_crimson(px[x, y]):
            xs.append(x)
            ys.append(y)
print(f'emblem-ish strong ink bbox print x {min(xs)}-{max(xs)} y {min(ys)}-{max(ys)} '
      f'-> CSS x {min(xs)/2:.1f}-{max(xs)/2:.1f} y {min(ys)/2:.1f}-{max(ys)/2:.1f}')

# --- oval frame: non-cream region around the opening ------------------------
ox0, oy0, ox1, oy1 = 1080, 220, 1420, 760
xs, ys = [], []
for y in range(oy0, oy1):
    for x in range(ox0, ox1):
        c = px[x, y]
        if lum(c) < 200 or is_crimson(c):
            xs.append(x)
            ys.append(y)
print(f'oval frame bbox print x {min(xs)}-{max(xs)} y {min(ys)}-{max(ys)} '
      f'-> CSS x {min(xs)/2:.1f}-{max(xs)/2:.1f} y {min(ys)/2:.1f}-{max(ys)/2:.1f}')

# --- per-row cream corridor over the body zone ------------------------------
def cream_run(y):
    """Widest contiguous cream run, in print px, and its bounds."""
    best = (0, 0, 0)
    run = 0
    for x in range(0, W):
        c = px[x, y]
        if not is_ornament(c):
            run += 1
            if run > best[0]:
                best = (run, x - run + 1, x)
        else:
            run = 0
    return best


print('== widest cream corridor, every 50 CSS px ==')
for cy in range(450, 1121, 50):
    y = cy * 2
    n, a, b = cream_run(y)
    print(f'  CSS y {cy:4d}: x {a/2:6.1f}-{b/2:6.1f}  width {n/2:6.1f}')

# --- bottom: highest ornament inside the intended columns ------------------
for lo, hi in ((60, 730), (70, 720)):
    for y in range(H - 1, 1300, -1):
        hit = next((x for x in range(lo * 2, hi * 2, 1) if is_ornament(px[x, y])), None)
        if hit is not None:
            print(f'bottom ornament topmost inside x {lo}-{hi} CSS: y {y/2:.1f} at x {hit/2:.1f}')
            break

# --- cartouche / side ornament inner reach over the body zone --------------
worst_l = (0, 0)
worst_r = (W, 0)
for y in range(560, 2080, 2):
    # first ornament coming in from each side, ignoring the outer border band
    for x in range(60, 500):
        if is_ornament(px[x, y]):
            if x > worst_l[0]:
                worst_l = (x, y)
            break
    for x in range(W - 60, W - 500, -1):
        if is_ornament(px[x, y]):
            if x < worst_r[0]:
                worst_r = (x, y)
            break
print(f'innermost left ornament print x {worst_l[0]} ({worst_l[0]/2:.1f} CSS) at CSS y {worst_l[1]/2:.1f}')
print(f'innermost right ornament print x {worst_r[0]} ({(W-1-worst_r[0])/2:.1f} CSS inset) at CSS y {worst_r[1]/2:.1f}')

# --- colours ---------------------------------------------------------------
def med(x0, y0, w, h):
    rs, gs, bs = [], [], []
    for y in range(y0, y0 + h):
        for x in range(x0, x0 + w):
            c = px[x, y]
            rs.append(c[0]); gs.append(c[1]); bs.append(c[2])
    return (round(median(rs)), round(median(gs)), round(median(bs)))


paper = med(500, 1400, 200, 200)
print('paper median', paper, '#%02X%02X%02X' % paper)
# crimson: deepest sample in the left border
crim = min((px[x, 1123] for x in range(120, 220)), key=lum)
print('crimson sample', crim, '#%02X%02X%02X' % crim)
# gold hairline
gold = max((px[x, 1123] for x in range(215, 230)), key=lambda c: c[0] - c[2])
print('gold sample', gold, '#%02X%02X%02X' % gold)
# darkest pixel in the body cream zone (watermark) and the median
body = [px[x, y] for y in range(1200, 2000, 4) for x in range(300, 1400, 4)]
print('darkest body pixel', min(body, key=lum), 'median', med(300, 1200, 1000, 700))

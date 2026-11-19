"""Raghuveer: box limits with the watermark excluded, edge band, dark pixel census."""
from PIL import Image

im = Image.open('assets/frames/raghuveer.jpg').convert('RGB')
W, H = im.size
px = im.load()


def lum(c):
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]


strong = lambda c: lum(c) < 190

# --- edge band: any non-white in the outer 40 print px ---------------------
for side, pts in {
    'top': [(x, y) for y in range(0, 40) for x in range(0, W, 4)],
    'bottom': [(x, y) for y in range(H - 40, H) for x in range(0, W, 4)],
    'left': [(x, y) for x in range(0, 40) for y in range(0, H, 4)],
    'right': [(x, y) for x in range(W - 40, W) for y in range(0, H, 4)],
}.items():
    vals = [px[x, y] for x, y in pts]
    bad = [v for v in vals if min(v) < 245]
    print(f'{side:6s} min channel {min(min(v) for v in vals):3d}  non-white samples {len(bad)}/{len(vals)}')

# --- dark pixel census in the body ----------------------------------------
pts = [(x, y) for y in range(600, 2100, 2) for x in range(150, 1450, 2) if lum(px[x, y]) < 190]
print(f'body lum<190: {len(pts)} px; bbox CSS x {min(p[0] for p in pts)/2:.0f}-{max(p[0] for p in pts)/2:.0f} '
      f'y {min(p[1] for p in pts)/2:.0f}-{max(p[1] for p in pts)/2:.0f}')

# --- left/right innermost ornament in the margin band ----------------------
worst_l = (0, 0)
worst_r = (W, 0)
for y in range(600, 1900, 2):
    l = next((x for x in range(300, 80, -1) if strong(px[x, y])), None)
    r = next((x for x in range(W - 300, W - 80) if strong(px[x, y])), None)
    if l is not None and l < 300 and l > worst_l[0]:
        worst_l = (l, y)
    if r is not None and r > W - 300 and r < worst_r[0]:
        worst_r = (r, y)
print(f'largest left reach CSS {worst_l[0]/2:.1f} at y {worst_l[1]/2:.0f}')
print(f'largest right reach CSS {worst_r[0]/2:.1f} (inset {(W-1-worst_r[0])/2:.1f}) at y {worst_r[1]/2:.0f}')

# --- bottom band: highest strong pixel inside the text columns -------------
for lo, hi in ((72, 714), (80, 714), (88, 714)):
    top = None
    for y in range(H - 1, 1600, -1):
        if any(strong(px[x, y]) for x in range(lo * 2, hi * 2)):
            top = y
            break
    print(f'bottom: highest strong inside x {lo}-{hi} = y {top/2:.1f}')

"""Per-row strong-ornament reach and the bottom band profile."""
from PIL import Image

im = Image.open('assets/frames/raghuveer.jpg').convert('RGB')
W, H = im.size
px = im.load()


def lum(c):
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]


def strong(c, t=195):
    return lum(c) < t


print('probe (81,740) CSS ->', px[162, 1480], 'lum', round(lum(px[162, 1480])))
print('probe (81,730) ->', px[162, 1460], 'lum', round(lum(px[162, 1460])))

print('== left/right strong reach per 5 CSS px, y 290-1000 ==')
worst_l = (0, 0)
worst_r = (W, 0)
for cy in range(290, 1001, 5):
    y = cy * 2
    l = next((x for x in range(90, 700) if strong(px[x, y])), None)
    r = next((x for x in range(W - 90, W - 700, -1) if strong(px[x, y])), None)
    if l is not None and l > worst_l[0]:
        worst_l = (l, cy)
    if r is not None and r < worst_r[0]:
        worst_r = (r, cy)
    if cy % 25 == 0:
        print(f'  y {cy:4d}: l {l/2 if l else None}  r {r/2 if r else None}')
print(f'worst left CSS {worst_l[0]/2:.1f} at y {worst_l[1]}')
print(f'worst right CSS {worst_r[0]/2:.1f} (inset {(W-1-worst_r[0])/2:.1f}) at y {worst_r[1]}')

print('== bottom band: first strong row and its x, inside x 60-735 ==')
for cy in range(860, 1001, 2):
    y = cy * 2
    hits = [x for x in range(120, 1470) if strong(px[x, y])]
    if hits:
        print(f'  y {cy}: first {hits[0]/2:.1f}  last {hits[-1]/2:.1f}  count {len(hits)}')
        if cy > 890:
            break

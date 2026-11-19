from PIL import Image, ImageFilter
import numpy as np
from collections import deque

im = Image.open('reference/jagannath-dark.jpg').convert('RGB')
a = np.asarray(im).astype(np.int32)
box = (650, 1050, 864, 1232)
x0, y0, x1, y1 = box
br = a[y0:y1, x0:x1]
bl = a[y0:y1, 0:x1 - x0][:, ::-1]
diff = np.abs(br - bl).sum(2)
mask = diff > 45
h, w = mask.shape

# connected components (8-neighbour)
lab = np.zeros((h, w), dtype=np.int32)
cur = 0
comps = []
for sy in range(h):
    for sx in range(w):
        if mask[sy, sx] and lab[sy, sx] == 0:
            cur += 1
            q = deque([(sy, sx)])
            lab[sy, sx] = cur
            cells = []
            while q:
                cy, cx = q.popleft()
                cells.append((cy, cx))
                for dy in (-1, 0, 1):
                    for dx in (-1, 0, 1):
                        if dy == 0 and dx == 0:
                            continue
                        ny, nx = cy + dy, cx + dx
                        if 0 <= ny < h and 0 <= nx < w and mask[ny, nx] and lab[ny, nx] == 0:
                            lab[ny, nx] = cur
                            q.append((ny, nx))
            ys = [c[0] for c in cells]; xs = [c[1] for c in cells]
            comps.append((cur, cells, min(xs), max(xs), min(ys), max(ys)))

keep = np.zeros((h, w), dtype=bool)
removed = []
for i, cells, xa, xb, ya, yb in comps:
    cw, ch = xb - xa + 1, yb - ya + 1
    # thin border-line strips: narrow and tall, or wide and flat
    if (cw <= 6 and ch >= 20) or (ch <= 6 and cw >= 15) or cw <= 2:
        removed.append((i, len(cells), xa, xb, ya, yb))
        continue
    m = lab == i
    big = [c for c in comps if c[2] >= 130 and c[4] == 0]
    if big and i == max(big, key=lambda c: len(c[1]))[0]:
        # big sparkle component that absorbed the vertical border bar: cut the bar
        yy, xx = np.where(m)
        cut = (xx >= 167) & (yy <= 116)
        m = m.copy()
        m[yy[cut], xx[cut]] = False
    keep |= m

print('removed strips:', len(removed))
for r in removed:
    print('  comp', r)
print('kept px:', int(keep.sum()))
out = (keep * 255).astype(np.uint8)
img = Image.fromarray(out, 'L')
img = img.filter(ImageFilter.MaxFilter(13))   # ~6 px dilation: cover glow/halo
img = img.filter(ImageFilter.GaussianBlur(2))
img.save('reference/jagannath-dark-sparkle-mask.png')
print('mask saved:', img.size)

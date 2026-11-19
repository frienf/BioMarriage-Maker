from PIL import Image
import numpy as np
from collections import deque

im = Image.open('reference/jagannath-dark.jpg').convert('RGB')
a = np.asarray(im).astype(np.int32)
box = (650, 1050, 864, 1232)
x0, y0, x1, y1 = box
br = a[y0:y1, x0:x1]
bl = a[y0:y1, 0:x1 - x0][:, ::-1]
diff = np.abs(br - bl).sum(2)
mask = diff > 60
h, w = mask.shape
lab = np.zeros((h, w), dtype=np.int32)
cur = 0
comps = {}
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
            comps[cur] = cells
print('components:', cur)
for i, cells in comps.items():
    if len(cells) > 15:
        ys = [c[0] for c in cells]; xs = [c[1] for c in cells]
        print('comp', i, 'size', len(cells), 'bbox x', min(xs), max(xs), 'y', min(ys), max(ys))

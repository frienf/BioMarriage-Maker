from PIL import Image
import numpy as np
im = Image.open('reference/shankha-mandala.jpg').convert('RGB')
a = np.asarray(im).astype(int)

def dark_runs(vals, thresh=195, minlen=1):
    mask = vals < thresh
    runs = []
    start = None
    for i, m in enumerate(mask):
        if m and start is None:
            start = i
        if not m and start is not None:
            if i - start >= minlen:
                runs.append((start, i - 1))
            start = None
    if start is not None:
        runs.append((start, len(mask) - 1))
    return runs

for y in [100, 200, 300, 400, 500, 600, 700, 800]:
    row = a[y]
    print('row', y, 'R<195 runs x:', dark_runs(row[:, 0], 195, 1)[:20], '... last', dark_runs(row[:, 0], 195, 1)[-5:])
for x in [100, 200, 400, 600, 700, 800]:
    col = a[:, x]
    print('col', x, 'R<195 runs y:', dark_runs(col[:, 0], 195, 1)[:12], '... last', dark_runs(col[:, 0], 195, 1)[-6:])
print('--- row 600 x 60..100 ---')
for x in range(60, 101):
    print(x, a[600, x], end='; ')
print()
print('--- row 600 x 790..896 ---')
for x in range(790, 896):
    print(x, a[600, x], end='; ')
print()
print('--- col 400 y 60..100 ---')
for y in range(60, 101):
    print(y, a[y, 400], end='; ')
print()
print('--- col 400 y 1080..1200 ---')
for y in range(1080, 1200):
    print(y, a[y, 400], end='; ')
print()

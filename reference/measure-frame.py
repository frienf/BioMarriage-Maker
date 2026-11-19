from PIL import Image
import numpy as np

p = np.asarray(Image.open('assets/frames/jagannath-dark.jpg').convert('RGB')).astype(np.int32)
H, W = p.shape[:2]
lum = p.mean(2)
# frame zone approx
x0, x1, y0, y1 = 880, 1350, 200, 700
reg = lum[y0:y1, x0:x1]
# panel = bright (>150)
mask = reg > 150
ys, xs = np.where(mask)
print('bright>150 bbox abs', xs.min() + x0, xs.max() + x0, ys.min() + y0, ys.max() + y0)
mask = reg > 190
ys, xs = np.where(mask)
print('bright>190 bbox abs', xs.min() + x0, xs.max() + x0, ys.min() + y0, ys.max() + y0)
# row scans at inner y's
for py in [260, 300, 400, 500, 600]:
    row = lum[py, x0:x1]
    idx = np.where(row > 150)[0]
    if len(idx):
        print('y', py, 'bright x', idx.min() + x0, idx.max() + x0)
for px in [950, 1050, 1200, 1280]:
    col = lum[y0:y1, px]
    idx = np.where(col > 150)[0]
    if len(idx):
        print('x', px, 'bright y', idx.min() + y0, idx.max() + y0)

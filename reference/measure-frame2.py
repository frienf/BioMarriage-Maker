from PIL import Image
import numpy as np

p = np.asarray(Image.open('assets/frames/jagannath-dark.jpg').convert('RGB')).astype(np.int32)
lum = p.mean(2)
x0, x1, y0, y1 = 900, 1340, 180, 710
mask = lum > 180
# per-row extents within the frame zone
print('ROW extents (lum>180), every 8px:')
for y in range(y0, y1, 8):
    idx = np.where(mask[y, x0:x1])[0]
    if len(idx):
        print('y', y, 'x', idx.min() + x0, idx.max() + x0, 'n', len(idx))
print()
print('COL extents (lum>180), every 8px:')
for x in range(x0, x1, 8):
    idx = np.where(mask[y0:y1, x])[0]
    if len(idx):
        print('x', x, 'y', idx.min() + y0, idx.max() + y0, 'n', len(idx))

from PIL import Image
import numpy as np

p = np.asarray(Image.open('assets/frames/jagannath-dark.jpg').convert('RGB')).astype(np.int32)
lum = p.mean(2)
print('top-right chamfer zone (y, xR lum>150):')
for y in range(270, 345):
    row = lum[y, 1270:1400]
    idx = np.where(row > 150)[0]
    if len(idx):
        print('y', y, 'xR', idx.max() + 1270)
print()
print('bottom-right chamfer zone:')
for y in range(625, 700):
    row = lum[y, 1270:1400]
    idx = np.where(row > 150)[0]
    if len(idx):
        print('y', y, 'xR', idx.max() + 1270)
print()
print('top edge, x from 1080 to 1320 at y 281..286, max lum:')
for y in range(278, 287):
    row = lum[y, 1090:1290]
    print('y', y, 'max', int(row.max()), 'x>150 from', (np.where(row > 150)[0].min() + 1090 if (row > 150).any() else -1), 'to', (np.where(row > 150)[0].max() + 1090 if (row > 150).any() else -1))

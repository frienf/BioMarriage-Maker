from PIL import Image
import numpy as np

p = np.asarray(Image.open('assets/frames/jagannath-dark.jpg').convert('RGB')).astype(np.int32)
lum = p.mean(2)
print('rows (y, left crossing lum>150, right crossing), top-left chamfer zone:')
for y in range(270, 345):
    row = lum[y, 1000:1150]
    idx = np.where(row > 150)[0]
    if len(idx):
        print('y', y, 'xL', idx.min() + 1000, 'xR', idx.max() + 1000)
print()
print('top straight edge: for y in 281..292, x range of lum>150:')
for y in [281, 284, 285, 286, 289, 292]:
    row = lum[y]
    idx = np.where(row > 150)[0]
    print('y', y, 'xL', idx.min(), 'xR', idx.max())
print()
print('bottom-left chamfer zone:')
for y in range(625, 700):
    row = lum[y, 1000:1160]
    idx = np.where(row > 150)[0]
    if len(idx):
        print('y', y, 'xL', idx.min() + 1000, 'xR', idx.max() + 1000)
print()
print('bottom straight edge y=680..690:')
for y in range(676, 692):
    row = lum[y]
    idx = np.where(row > 150)[0]
    if len(idx):
        print('y', y, 'xL', idx.min(), 'xR', idx.max())

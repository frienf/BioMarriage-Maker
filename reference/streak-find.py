from PIL import Image
import numpy as np

pnt = Image.open('assets/frames/jagannath-dark.jpg').convert('RGB')
a = np.asarray(pnt).astype(np.int32)
H, W = a.shape[:2]
lum = a.mean(2)
# dark margin area below the border (y > 2100), right half
reg = lum[2050:2246, 1200:1588]
ys, xs = np.where(reg > 58)
print('count', len(xs))
if len(xs):
    print('bbox abs', xs.min() + 1200, xs.max() + 1200, ys.min() + 2050, ys.max() + 2050)
# print the grid of that area
small = reg[::4, ::4]
for i, row in enumerate(small):
    print(2050 + i * 4, ''.join('#' if v > 80 else ('+' if v > 58 else '.') for v in row))

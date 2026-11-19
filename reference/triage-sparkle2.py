from PIL import Image
import numpy as np

im = Image.open('reference/jagannath-dark.jpg').convert('RGB')
a = np.asarray(im).astype(np.int32)
H, W = a.shape[:2]
x0, y0 = 720, 1100
reg = a[y0:H, x0:W]
mx = reg.max(2); mn = reg.min(2)
sat = mx - mn
lum = reg.mean(2)
spark = (lum > 100) & (sat < 70)
ys, xs = np.where(spark)
print('count', spark.sum())
print('bbox abs', xs.min() + x0, xs.max() + x0, ys.min() + y0, ys.max() + y0)
# classic sparkle is near-white: lum > 140 & sat < 45
spark2 = (lum > 140) & (sat < 45)
ys, xs = np.where(spark2)
print('strict', spark2.sum(), 'bbox abs', xs.min() + x0, xs.max() + x0, ys.min() + y0, ys.max() + y0)
# print lum grid of the region at low res to see shape
small = lum[::4, ::4]
for row in small:
    print(''.join('#' if v > 150 else ('+' if v > 110 else '.') for v in row))

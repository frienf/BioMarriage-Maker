from PIL import Image
import numpy as np

im = Image.open('reference/jagannath-dark.jpg').convert('RGB')
a = np.asarray(im).astype(np.int32)
H, W = a.shape[:2]
print('W H', W, H)
# region of interest: bottom-right corner
x0, y0 = 650, 1050
reg = a[y0:H, x0:W]
mx = reg.max(2); mn = reg.min(2)
sat = mx - mn
lum = reg.mean(2)
# sparkle = bright AND low saturation (grey/white)
spark = (lum > 110) & (sat < 60)
ys, xs = np.where(spark)
print('sparkle-ish count', spark.sum())
print('bbox local', xs.min(), xs.max(), ys.min(), ys.max())
print('bbox abs', xs.min() + x0, xs.max() + x0, ys.min() + y0, ys.max() + y0)
# stricter: very bright & low sat
spark2 = (lum > 150) & (sat < 40)
ys, xs = np.where(spark2)
print('strict count', spark2.sum())
if len(xs):
    print('bbox abs', xs.min() + x0, xs.max() + x0, ys.min() + y0, ys.max() + y0)
# sample star (gold) colour and border gold
for (x, y) in [(799, 1151), (70, 1151), (300, 44), (100, 1000), (30, 600), (820, 600), (432, 200)]:
    print('px', x, y, a[y, x])

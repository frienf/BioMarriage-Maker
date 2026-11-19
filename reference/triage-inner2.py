from PIL import Image
import numpy as np

im = Image.open('reference/jagannath-dark.jpg').convert('RGB')
a = np.asarray(im).astype(np.int32)
H, W = a.shape[:2]
lum = a.mean(2)
mid = lum[:, 300:560]
print('TOP rows 70..115 counts (thr 110):')
for y in range(70, 116):
    c = int((mid[y] > 110).sum())
    print('row', y, c)
print('BOTTOM rows 1108..1140 counts (thr 110):')
for y in range(1108, 1141):
    c = int((mid[y] > 110).sum())
    print('row', y, c)
midv = lum[150:1100, :]
print('LEFT cols 100..122 counts (thr 110):')
for x in range(100, 123):
    c = int((midv[:, x] > 110).sum())
    print('col', x, c)
print('RIGHT cols 748..768 counts (thr 110):')
for x in range(748, 769):
    c = int((midv[:, x] > 110).sum())
    print('col', x, c)

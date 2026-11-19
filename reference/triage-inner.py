from PIL import Image
import numpy as np

im = Image.open('reference/jagannath-dark.jpg').convert('RGB')
a = np.asarray(im).astype(np.int32)
H, W = a.shape[:2]
lum = a.mean(2)
mid = lum[:, 300:560]
print('TOP rows 70..115 (central band count>120):')
for y in range(70, 116):
    c = int((mid[y] > 110).sum())
    if c > 120:
        print('row', y, c)
print('BOTTOM rows 1100..1145 (central band count>120):')
for y in range(1100, 1146):
    c = int((mid[y] > 110).sum())
    if c > 120:
        print('row', y, c)
midv = lum[150:1100, :]
print('LEFT cols 95..125 (rows 150..1100 count>400):')
for x in range(95, 126):
    c = int((midv[:, x] > 110).sum())
    if c > 400:
        print('col', x, c)
print('RIGHT cols 740..770 (rows 150..1100 count>400):')
for x in range(740, 771):
    c = int((midv[:, x] > 110).sum())
    if c > 400:
        print('col', x, c)

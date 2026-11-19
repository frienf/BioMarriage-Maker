from PIL import Image
import numpy as np

im = Image.open('reference/jagannath-dark.jpg').convert('RGB')
a = np.asarray(im).astype(np.int32)
H, W = a.shape[:2]
lum = a.mean(2)
for i in range(3):
    print('row', i, a[i].mean(0).round(1), 'row', H - 1 - i, a[H - 1 - i].mean(0).round(1))
for i in range(3):
    print('col', i, a[:, i].mean(0).round(1), 'col', W - 1 - i, a[:, W - 1 - i].mean(0).round(1))
# anomalous (very bright) pixels in outer 2 px
outer = np.concatenate([a[0:2].reshape(-1, 3), a[-2:].reshape(-1, 3), a[:, 0:2].reshape(-1, 3), a[:, -2:].reshape(-1, 3)])
l = outer.mean(1)
print('outer 2px max lum', l.max(), 'count>100', int((l > 100).sum()))
# JPEG noise check: variance of the flat dark area
flat = a[400:700, 60:140].reshape(-1, 3).astype(float)
print('flat area mean', flat.mean(0).round(2), 'std', flat.std(0).round(2))

from PIL import Image
import numpy as np

im = Image.open('reference/jagannath-dark.jpg').convert('RGB')
a = np.asarray(im).astype(np.int32)
H, W = a.shape[:2]
lum = a.mean(2)

def profile(name, axis_vals):
    # axis_vals: list of (index, mean over the other axis for bright-line detection)
    pass

# For each side, print column/row means to find gold lines
colmean = (lum > 110).sum(axis=0)
rowmean = (lum > 110).sum(axis=1)
print('left cols 0..120:')
for x in range(0, 120):
    if colmean[x] > 50:
        print(x, int(colmean[x]))
print('right cols 744..864:')
for x in range(744, 864):
    if colmean[x] > 50:
        print(x, int(colmean[x]))
print('top rows 0..120:')
for y in range(0, 120):
    if rowmean[y] > 50:
        print(y, int(rowmean[y]))
print('bottom rows 1112..1232:')
for y in range(1112, 1232):
    if rowmean[y] > 50:
        print(y, int(rowmean[y]))

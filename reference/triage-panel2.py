from PIL import Image
import numpy as np

im = Image.open('reference/jagannath-dark.jpg').convert('RGB')
a = np.asarray(im).astype(np.int32)
H, W = a.shape[:2]
lum = a.mean(2)
reg = lum[60:340, :]
mask = reg > 150
ys, xs = np.where(mask)
print('bright>150 in y 60..340: bbox abs x', xs.min(), xs.max(), 'y', ys.min() + 60, ys.max() + 60)
# for the inner panel (excluding gold lines ~150-190), use >190
mask2 = reg > 190
ys, xs = np.where(mask2)
print('bright>190: bbox abs x', xs.min(), xs.max(), 'y', ys.min() + 60, ys.max() + 60)
# columns of the panel: find x range where lum>200 in the middle row y=200
row = lum[200]
idx = np.where(row > 200)[0]
print('y=200 bright>200 x', idx.min(), idx.max())
row = lum[120]
idx = np.where(row > 200)[0]
print('y=120 bright>200 x', idx.min(), idx.max())
row = lum[300]
idx = np.where(row > 200)[0]
print('y=300 bright>200 x', idx.min(), idx.max())
col = lum[:, 700]
idx = np.where(col > 200)[0]
idx = idx[(idx >= 60) & (idx <= 340)]
print('x=700 bright>200 y', idx.min(), idx.max())

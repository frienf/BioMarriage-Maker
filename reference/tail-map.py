from PIL import Image
import numpy as np

a = np.asarray(Image.open('reference/jagannath-dark.jpg').convert('RGB')).astype(np.int32)
bl = a[1165:1210, 0:220][:, ::-1]
br = a[1165:1210, 644:864]
d = br.mean(2) - bl.mean(2)
for thr in [6, 10, 15, 25]:
    mask = d > thr
    ys, xs = np.where(mask)
    # restrict to below the border line y>=1180 (local >= 15)
    m2 = mask.copy()
    m2[:15] = False
    ys2, xs2 = np.where(m2)
    if len(xs2):
        print('thr', thr, 'below-border count', len(xs2), 'bbox abs', xs2.min() + 644, xs2.max() + 644, ys2.min() + 1165, ys2.max() + 1165)
    else:
        print('thr', thr, 'below-border: none')
# also check the whole sparkle area extent with very low threshold, excluding border line rows
mask = d > 6
m2 = mask.copy()
m2[15:22] = False   # border line rows y 1180-1187
ys, xs = np.where(m2)
print('low-thr bbox abs', xs.min() + 644, xs.max() + 644, ys.min() + 1165, ys.max() + 1165, 'count', m2.sum())
for y in range(1170, 1210, 2):
    row = d[y - 1165]
    idx = np.where(row > 6)[0]
    if len(idx):
        print('y', y, 'x', idx.min() + 644, idx.max() + 644)

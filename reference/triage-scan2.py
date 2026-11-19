from PIL import Image
import numpy as np

im = Image.open('reference/jagannath-dark.jpg').convert('RGB')
a = np.asarray(im).astype(np.int32)
H, W = a.shape[:2]
lum = a.mean(2)

# bright (gold) pixels threshold
for thr in [80, 110, 140, 160]:
    ys, xs = np.where(lum > thr)
    if len(xs):
        print(f'lum>{thr}: count={len(xs)} bbox x[{xs.min()},{xs.max()}] y[{ys.min()},{ys.max()}]')
    else:
        print(f'lum>{thr}: none')

# per-side: distance from each edge to the first row/col containing a bright (>110) pixel
for thr in [100, 130]:
    print('--- threshold', thr)
    rows = np.where((lum > thr).any(axis=1))[0]
    cols = np.where((lum > thr).any(axis=0))[0]
    print('first bright row', rows.min(), 'last', rows.max(), 'first bright col', cols.min(), 'last', cols.max())

# bottom-right corner detail: find very bright pixels (sparkle is whiteish)
reg = a[H - 130:, W - 130:]
lumr = reg.mean(2)
ys, xs = np.where(lumr > 150)
print('BR corner bright>150 count', len(xs))
if len(xs):
    print('BR bright bbox (local)', xs.min(), xs.max(), ys.min(), ys.max(), '-> abs', xs.min() + W - 130, xs.max() + W - 130, ys.min() + H - 130, ys.max() + H - 130)

# bottom-left corner for comparison
reg = a[H - 130:, :130]
lumr = reg.mean(2)
ys, xs = np.where(lumr > 150)
print('BL bright>150 count', len(xs))
if len(xs):
    print('BL bright bbox (local)', xs.min(), xs.max(), ys.min(), ys.max())

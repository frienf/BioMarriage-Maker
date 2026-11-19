from PIL import Image
import numpy as np

a = np.asarray(Image.open('reference/jagannath-dark.jpg').convert('RGB')).astype(np.int32)
# sparkle ~ abs x 740..840, y 1135..1215 ; detect bright low-sat pixels
reg = a[1130:1215, 730:850]
mx = reg.max(2); mn = reg.min(2)
lum = reg.mean(2)
sp = (lum > 105) & ((mx - mn) < 80)
ys, xs = np.where(sp)
print('bbox abs', xs.min() + 730, xs.max() + 730, ys.min() + 1130, ys.max() + 1130)
# leftmost bright at y around 1170-1180
for y in [1150, 1160, 1170, 1174, 1180, 1190, 1198, 1204]:
    row = a[y, 730:850]
    l = row.mean(1)
    idx = np.where(l > 100)[0]
    if len(idx):
        print('y', y, 'x range', idx.min() + 730, idx.max() + 730)
    else:
        print('y', y, 'none')

from PIL import Image
import numpy as np

a = np.asarray(Image.open('reference/jagannath-dark.jpg').convert('RGB')).astype(np.int32)
bl = a[1181:1232, 0:214][:, ::-1].mean(2)
br = a[1181:1232, 650:864].mean(2)
d = br - bl
mask = (br > 52) & (d > 12)
ys, xs = np.where(mask)
print('streak-ish px below border line:', mask.sum())
if len(xs):
    print('bbox abs', xs.min() + 650, xs.max() + 650, ys.min() + 1181, ys.max() + 1181)
for y in range(1181, 1232, 4):
    row = a[y, 650:864].mean(1)
    idx = np.where((row > 52) & ((row - bl[y - 1181]) > 12))[0]
    if len(idx):
        print('y', y, 'x', idx.min() + 650, idx.max() + 650)

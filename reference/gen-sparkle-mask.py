from PIL import Image
import numpy as np

im = Image.open('reference/jagannath-dark.jpg').convert('RGB')
a = np.asarray(im).astype(np.int32)
H, W = a.shape[:2]
box = (650, 1050, 864, 1232)   # matches the mirror extraction window
x0, y0, x1, y1 = box
br = a[y0:y1, x0:x1]
bl = a[y0:y1, 0:x1 - x0][:, ::-1]
diff = np.abs(br - bl).sum(2)          # 0..765
mask = diff > 60
print('mask px >60:', int(mask.sum()))
# connected components: keep only the large sparkle component(s)
from scipy import ndimage
lab, n = ndimage.label(mask)
print('components:', n)
sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
for i, s in enumerate(sizes, 1):
    if s > 20:
        ys, xs = np.where(lab == i)
        print('comp', i, 'size', int(s), 'bbox x', xs.min(), xs.max(), 'y', ys.min(), ys.max())

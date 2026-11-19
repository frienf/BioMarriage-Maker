from PIL import Image
import numpy as np

im = Image.open('reference/jagannath-dark.jpg').convert('RGB')
a = np.asarray(im).astype(np.int32)
H, W = a.shape[:2]
y0 = H - 182
half = W // 2
right = a[y0:H, W - half:W]
left_flop = a[y0:H, 0:half][:, ::-1]
diff = np.abs(right - left_flop).sum(2)
for thr in (100, 150, 200, 260):
    ys, xs = np.where(diff > thr)
    if len(xs):
        print('thr', thr, 'count', len(xs), 'bbox rel', xs.min(), xs.max(), ys.min(), ys.max(),
              'abs', xs.min() + W - half, xs.max() + W - half, ys.min() + y0, ys.max() + y0)
    else:
        print('thr', thr, 'none')

from PIL import Image
import numpy as np

im = Image.open('reference/jagannath-dark.jpg').convert('RGB')
a = np.asarray(im).astype(np.int32)
H, W = a.shape[:2]
print('size', W, H, 'ratio', round(W / H, 4), 'off A4 %', round(abs(W / H - 1 / 2**0.5) / (1 / 2**0.5) * 100, 2))
print('dpi at A4 8.27in:', round(W / 8.27, 1))
for name, strip in [('top', a[0:4]), ('bottom', a[-4:]), ('left', a[:, 0:4]), ('right', a[:, -4:])]:
    s = strip.reshape(-1, 3)
    print(name, 'mean', s.mean(0).round(1), 'min', s.min(0), 'max', s.max(0))
for (x, y) in [(2, 2), (W - 3, 2), (2, H - 3), (W - 3, H - 3), (W // 2, H // 2)]:
    print('px', x, y, a[y, x])

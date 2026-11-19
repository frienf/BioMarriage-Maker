from PIL import Image
import numpy as np

im = Image.open('reference/jagannath-dark.jpg').convert('RGB')
a = np.asarray(im).astype(np.int32)
H, W = a.shape[:2]
# full-width bottom strip comparison
strip_h = 182
# BR half vs mirrored BL half, same y range
y0 = H - strip_h
half = W // 2
right = a[y0:H, W - half:W]           # right half, original orientation
left = a[y0:H, 0:half]                # left half
left_flop = left[:, ::-1]             # mirrored
for dx in range(-6, 7):
    if dx >= 0:
        rf = right[:, dx:]; lf = left_flop[:, :left_flop.shape[1] - dx] if dx else left_flop
    else:
        rf = right[:, :right.shape[1] + dx]; lf = left_flop[:, -dx:]
    d = np.abs(rf - lf).mean()
    print('dx', dx, 'mean abs diff', round(d, 3))

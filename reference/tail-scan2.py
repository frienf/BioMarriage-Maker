from PIL import Image
import numpy as np

p = np.asarray(Image.open('assets/frames/jagannath-dark.jpg').convert('RGB')).astype(np.int32)
reg = p[2100:2165, 1420:1475]
lum = reg.mean(2)
for i, row in enumerate(lum[::2]):
    print(2100 + i * 2, ''.join('#' if v > 75 else ('+' if v > 58 else '.') for v in row))

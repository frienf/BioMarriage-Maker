from PIL import Image
import numpy as np

a = np.asarray(Image.open('reference/jagannath-dark.jpg').convert('RGB')).astype(np.int32)
for (x, y) in [(804, 1192), (800, 1198), (801, 1200), (799, 1202), (810, 1187)]:
    mx = 863 - x
    print('BR', (x, y), tuple(a[y, x]), '| BL', (mx, y), tuple(a[y, mx]))

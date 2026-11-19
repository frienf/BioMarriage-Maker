from PIL import Image
import numpy as np

a = np.asarray(Image.open('reference/jagannath-dark.jpg').convert('RGB')).astype(np.int32)
p = np.asarray(Image.open('assets/frames/jagannath-dark.jpg').convert('RGB')).astype(np.int32)
s = 1508 / 864
for (sx, sy) in [(800, 1192), (803, 1196), (806, 1200), (808, 1203), (798, 1194), (811, 1196)]:
    px = round(40 + sx * s)
    py = round(48 + sy * s)
    print('src', (sx, sy), tuple(a[sy, sx]), '-> print', (px, py), tuple(p[py, px]))

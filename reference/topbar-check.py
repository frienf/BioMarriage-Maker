from PIL import Image
import numpy as np

p = np.asarray(Image.open('assets/frames/jagannath-dark.jpg').convert('RGB')).astype(np.int32)
lum = p.mean(2)
for x in [1100, 1150, 1200, 1250, 1292]:
    print('x', x)
    for y in range(260, 292):
        v = int(lum[y, x])
        print(y, v, end=' | ')
    print()
    print()

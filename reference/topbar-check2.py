from PIL import Image
import numpy as np

p = np.asarray(Image.open('assets/frames/jagannath-dark.jpg').convert('RGB')).astype(np.int32)
lum = p.mean(2)
for x in [1100, 1150, 1200, 1250, 1292]:
    vals = ' '.join(f'{y}:{int(lum[y, x])}' for y in range(276, 292))
    print('x', x, vals)

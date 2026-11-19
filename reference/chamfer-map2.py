from PIL import Image
import numpy as np

p = np.asarray(Image.open('assets/frames/jagannath-dark.jpg').convert('RGB')).astype(np.int32)
lum = p.mean(2)
print('     ', ' '.join(f'{x:3d}' for x in range(1020, 1111, 2)))
for y in range(270, 330, 2):
    row = ''
    for x in range(1020, 1111, 2):
        v = lum[y, x]
        row += '  #' if v > 120 else ('  +' if v > 70 else '  .')
    print(f'{y:3d}', row)

from PIL import Image
import numpy as np

p = np.asarray(Image.open('assets/frames/jagannath-dark.jpg').convert('RGB')).astype(np.int32)
lum = p.mean(2)
# coarse map: x from 1060 to 1130 step 2, y from 288 to 336 step 2; mark >120 as #, >70 as +, else .
print('     ', ' '.join(f'{x:3d}' for x in range(1060, 1131, 2)))
for y in range(286, 340, 2):
    row = ''
    for x in range(1060, 1131, 2):
        v = lum[y, x]
        row += '  #' if v > 120 else ('  +' if v > 70 else '  .')
    print(f'{y:3d}', row)

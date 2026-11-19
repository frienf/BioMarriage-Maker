from PIL import Image
import numpy as np

p = np.asarray(Image.open('assets/frames/jagannath-dark.jpg').convert('RGB')).astype(np.int32)
lum = p.mean(2)
print('     x:')
print('      ', ' '.join(f'{x:4d}' for x in range(1040, 1146, 2)))
for y in range(252, 302, 1):
    row = ''.join(f'{int(lum[y, x]):4d}' for x in range(1040, 1146, 2))
    print(f'y={y:3d}', row)

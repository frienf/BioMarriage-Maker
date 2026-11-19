from PIL import Image
import numpy as np

p = np.asarray(Image.open('assets/frames/jagannath-dark.jpg').convert('RGB')).astype(np.int32)
lum = p.mean(2)
print('x=1180, y 220..300:')
for y in range(220, 301):
    v = int(lum[y, 1180])
    print(y, v, end='  |  ')
print()
print()
print('x=1250, y 240..300:')
for y in range(240, 301):
    v = int(lum[y, 1250])
    print(y, v, end='  |  ')
print()
print()
print('y=677..715 at x=1180:')
for y in range(677, 716):
    v = int(lum[y, 1180])
    print(y, v, end='  |  ')
print()

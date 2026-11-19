from PIL import Image
import numpy as np

p = np.asarray(Image.open('assets/frames/jagannath-dark.jpg').convert('RGB')).astype(np.int32)
lum = p.mean(2)
print('TOP-RIGHT chamfer zone, x 1290..1365, y 265..335:')
print('     ', ' '.join(f'{x:4d}' for x in range(1290, 1366, 2)))
for y in range(265, 335, 2):
    row = ''
    for x in range(1290, 1366, 2):
        v = lum[y, x]
        row += '  #' if v > 120 else ('  +' if v > 70 else '   .')
    print(f'{y:3d}', row)
print()
print('BOTTOM-LEFT chamfer zone, x 1040..1130, y 615..700:')
print('     ', ' '.join(f'{x:4d}' for x in range(1040, 1131, 2)))
for y in range(615, 700, 2):
    row = ''
    for x in range(1040, 1131, 2):
        v = lum[y, x]
        row += '  #' if v > 120 else ('  +' if v > 70 else '   .')
    print(f'{y:3d}', row)

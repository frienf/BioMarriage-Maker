from PIL import Image
import numpy as np

p = np.asarray(Image.open('assets/frames/jagannath-dark.jpg').convert('RGB')).astype(np.int32)
lum = p.mean(2)
# from panel left edge (x=1050) going left, find where lum returns to ~41
for y in [350, 480, 640]:
    print('row', y)
    for x in range(1049, 1000, -1):
        print(x, int(lum[y, x]), end='  |  ')
    print()
print()
# from panel top edge going up at x=1180
for y in range(288, 240, -1):
    print(y, int(lum[y, 1180]), end='  |  ')
print()
print()
# from panel bottom edge going down at x=1180
for y in range(678, 726):
    print(y, int(lum[y, 1180]), end='  |  ')
print()
print()
# from panel right edge going right at y=480
for x in range(1327, 1375):
    print(x, int(lum[480, x]), end='  |  ')
print()

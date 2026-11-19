from PIL import Image
import numpy as np

im = Image.open('reference/jagannath-dark.jpg').convert('RGB')
a = np.asarray(im).astype(np.int32)
H, W = a.shape[:2]
lum = a.mean(2)
print('TOP rows full-width counts:')
for y in [28, 29, 30, 31, 40, 44, 45, 53, 54, 55, 66, 67, 84, 85, 86]:
    print('row', y, int((lum[y] > 110).sum()))
print('BOTTOM rows full-width counts:')
for y in [1118, 1119, 1120, 1125, 1126, 1127, 1128, 1134, 1135, 1136, 1145, 1146, 1157, 1158, 1159, 1164, 1165, 1175, 1186, 1199]:
    print('row', y, int((lum[y] > 110).sum()))
print('LEFT cols full-height counts:')
for x in [25, 26, 27, 36, 37, 41, 42, 43, 50, 51, 52, 53, 63, 64, 65, 83, 84, 85, 109, 110, 111, 112, 113, 114]:
    print('col', x, int((lum[:, x] > 110).sum()))
print('RIGHT cols full-height counts:')
for x in [748, 749, 750, 754, 755, 756, 757, 758, 779, 780, 781, 792, 799, 800, 810, 811, 821, 822, 836, 837]:
    print('col', x, int((lum[:, x] > 110).sum()))

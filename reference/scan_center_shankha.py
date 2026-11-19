from PIL import Image
import numpy as np
im = Image.open('reference/shankha-mandala.jpg').convert('RGB')
a = np.asarray(im).astype(int)
for y in [200, 205, 206, 207, 210, 215, 220]:
    print('--- y', y)
    for x in range(360, 545):
        p=a[y,x]
        print(f'{x}:{p[0]},{p[1]},{p[2]}', end=' ')
    print()
print('--- vertical x=448')
for y in range(100, 300):
    p=a[y,448]
    print(f'{y}:{p[0]},{p[1]},{p[2]}', end=' ')
print()

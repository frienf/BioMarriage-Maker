from PIL import Image
import numpy as np
im=Image.open('assets/frames/shankha-mandala.jpg').convert('RGB')
a=np.asarray(im).astype(int)
for y in [460,461,462]:
    print('--- row',y)
    for x in range(650,945):
        p=a[y,x]
        print(f'{x}:{p[0]},{p[1]},{p[2]}',end=' ')
    print()
print('--- col 794')
for y in range(320,610):
    p=a[y,794]
    print(f'{y}:{p[0]},{p[1]},{p[2]}',end=' ')
print()

from PIL import Image
import numpy as np
im = Image.open('reference/shankha-mandala.jpg').convert('RGB')
a = np.asarray(im).astype(int)
print(im.size)
for y in [0,5,10,15,18,20,22,25,30,40,50,60,65,68,70,72,75,80,90,100,110,150,200,300,500,900,1090,1100,1105,1110,1120,1130,1140,1150,1160,1170,1180,1190,1195,1199]:
    row = a[y]
    print(y, 'mean', row.mean(0).round(1), 'x0', row[0], 'x20', row[20], 'x70', row[70], 'x80', row[80], 'x895', row[-1])
print('--- columns at y=600 ---')
row = a[600]
for x in [0,5,10,15,18,20,22,25,30,40,50,60,65,68,70,72,75,80,90,100,110,150,300,700,830,845,860,870,878,885,890,895]:
    print(x, row[x])

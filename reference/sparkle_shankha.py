from PIL import Image
import numpy as np
im = Image.open('reference/shankha-mandala.jpg').convert('RGB')
a = np.asarray(im).astype(int)
# mirror difference across vertical centre of the image
flip = a[:, ::-1]
d = np.abs(a - flip).sum(axis=2)
# inspect bottom 200 rows
for y in range(1040, 1200, 10):
    row = d[y, 700:896]
    print(y, 'max', row.max(), 'mean', round(row.mean(),1), '>90 bbox', end=' ')
    xs = np.where(row > 90)[0]
    if len(xs): print((xs.min()+700, xs.max()+700), 'count', len(xs))
    else: print('-')
# global symmetry per row in border area
print('row mean diff 0..80', [round(d[y].mean(),1) for y in range(0,81,10)])
print('row mean diff 1120..1199', [round(d[y].mean(),1) for y in range(1120,1200,10)])
# sparkle high-luminance pixels in BR
lum = 0.2126*a[:,:,0]+0.7152*a[:,:,1]+0.0722*a[:,:,2]
sub = lum[1060:1200, 730:896]
print('lum max', sub.max(), 'at', np.unravel_index(np.argmax(sub), sub.shape))
for t in [200,205,210,215,220,225,230]:
    ys,xs = np.where(sub>t)
    if len(xs): print('lum>',t,'bbox', xs.min()+730, ys.min()+1060, xs.max()+730, ys.max()+1060, 'count',len(xs))
# print a coarse luminance map of BR 780..896 x 1060..1200 in 4px blocks
for y in range(1060, 1200, 8):
    line=''
    for x in range(760, 896, 4):
        v = lum[y:y+8, x:x+4].mean()
        line += ' .:-=+*#%@'[min(9, int((v-160)/8))]
    print(y, line)

from PIL import Image
import numpy as np
im = Image.open('reference/shankha-mandala.jpg').convert('RGB')
a = np.asarray(im).astype(float)
mx = a.max(axis=2); mn = a.min(axis=2)
sat = (mx - mn) / np.maximum(mx, 1)
lum = 0.2126*a[:,:,0] + 0.7152*a[:,:,1] + 0.0722*a[:,:,2]
gold = (sat > 0.34) & (lum < 235)
# ring only: x 320..590, y 85..330
sub = gold[85:335, 320:592]
ys, xs = np.where(sub)
print('ring gold bbox x', xs.min()+320, xs.max()+320, 'y', ys.min()+85, ys.max()+85)
# per-row extremes to see petal tips
for y in range(85, 335, 10):
    row = np.where(gold[y, 320:592])[0]
    if len(row): print(y, row.min()+320, row.max()+320)
# mandala bbox: gold in y 330..1100, x 100..800
sub = gold[330:1100, 100:800]
ys, xs = np.where(sub)
print('mandala-ish gold bbox x', xs.min()+100, xs.max()+100, 'y', ys.min()+330, ys.max()+330)
# sparkle bbox: very light pixels (R>235,G>225,B>205) in BR corner
br = a[1040:1200, 700:896]
light = (br[:,:,0] > 238) & (br[:,:,1] > 228) & (br[:,:,2] > 205)
ys, xs = np.where(light)
print('sparkle light bbox x', xs.min()+700, xs.max()+700, 'y', ys.min()+1040, ys.max()+1040, 'count', len(xs))
# a stricter mask
light2 = (br[:,:,0] > 245) & (br[:,:,1] > 235) & (br[:,:,2] > 215)
ys, xs = np.where(light2)
print('sparkle strict bbox x', xs.min()+700, xs.max()+700, 'y', ys.min()+1040, ys.max()+1040, 'count', len(xs))

from PIL import Image
import numpy as np

im = Image.open('reference/jagannath-dark.jpg').convert('RGB')
a = np.asarray(im).astype(np.int32)
H, W = a.shape[:2]
mx = a.max(2); mn = a.min(2)
sat = mx - mn
lum = a.mean(2)
# candidate white/grey bright (sparkle or opening panel), excluding large opening by bbox reporting
cand = (lum > 150) & (sat < 60)
ys, xs = np.where(cand)
print('total cand', cand.sum())
# connected components via scipy? do a simple label with numpy-free approach: use PIL? Just report grid counts per 100px cell
for gy in range(0, H, 200):
    row = []
    for gx in range(0, W, 200):
        row.append(int(cand[gy:gy+200, gx:gx+200].sum()))
    print(gy, row)

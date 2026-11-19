from PIL import Image
import numpy as np
import math
from collections import deque
im = Image.open('reference/shankha-mandala.jpg').convert('RGB')
a = np.asarray(im).astype(float)
mx = a.max(axis=2); mn = a.min(axis=2)
sat = (mx - mn) / np.maximum(mx, 1)
lum = 0.2126*a[:,:,0] + 0.7152*a[:,:,1] + 0.0722*a[:,:,2]

# beige interior via BFS seeded at (y=180,x=448) within the photo region
seed = (180, 448)
cand = (sat < 0.30) & (lum > 165)
H, W = cand.shape
seen = np.zeros((H, W), bool)
q = deque([seed]); seen[seed] = True
while q:
    y, x = q.popleft()
    for dy, dx in ((1,0),(-1,0),(0,1),(0,-1)):
        yy, xx = y+dy, x+dx
        if 0 <= yy < H and 0 <= xx < W and not seen[yy,xx] and cand[yy,xx]:
            seen[yy,xx] = True; q.append((yy,xx))
# keep only photo area
comp = seen.copy()
comp[:40,:] = False; comp[320:,:] = False; comp[:,:300] = False; comp[:,600:] = False
ys, xs = np.where(comp)
print('interior bbox x', xs.min(), xs.max(), 'y', ys.min(), ys.max(), 'size', xs.max()-xs.min()+1, ys.max()-ys.min()+1)
print('interior centroid', round(xs.mean(),2), round(ys.mean(),2), 'area', int(comp.sum()))

# gold mask bbox around the ring (exclude conches by x window)
gold = (sat > 0.34) & (lum < 235)
sub = gold[40:320, 330:575]
ys2, xs2 = np.where(sub)
print('ring bbox x', xs2.min()+330, xs2.max()+330, 'y', ys2.min()+40, ys2.max()+40)

cy, cx = ys.mean(), xs.mean()
print('center', round(cx,2), round(cy,2))
print('--- radial inner rim edges ---')
for deg in range(0, 360, 15):
    th = math.radians(deg)
    edge = None
    for r in np.arange(40, 100, 0.25):
        y = int(round(cy + r*math.sin(th))); x = int(round(cx + r*math.cos(th)))
        if not (0 <= y < H and 0 <= x < W): continue
        if r > 45 and sat[y,x] > 0.36 and lum[y,x] < 225:
            edge = (round(r,2), round(lum[y,x],1), round(sat[y,x],2), tuple(a[y,x].astype(int)))
            break
    print(deg, 'edge', edge)
print('--- conch bboxes (gold in x ranges) ---')
for x0,x1 in ((245,330),(570,660)):
    sub = gold[100:320, x0:x1]
    ys3, xs3 = np.where(sub)
    print(x0, x1, 'bbox x', xs3.min()+x0, xs3.max()+x0, 'y', ys3.min()+100, ys3.max()+100)

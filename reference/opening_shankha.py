from PIL import Image
import numpy as np
im = Image.open('reference/shankha-mandala.jpg').convert('RGB')
a = np.asarray(im).astype(int)

def runs(mask):
    out=[]; s=None
    for i,m in enumerate(mask):
        if m and s is None: s=i
        if not m and s is not None: out.append((s,i-1)); s=None
    if s is not None: out.append((s,len(mask)-1))
    return out

# horizontal profiles through the opening at several y
for y in [100, 110, 120, 130, 140, 150, 160, 169, 170, 180, 190, 200, 210, 220, 230, 240]:
    row=a[y]
    # gold-ish: R-B > 60 and R < 225
    mask=(row[:,0]-row[:,2] > 55) & (row[:,0] < 228)
    print('y',y,'gold runs',runs(mask)[:12])

print('--- vertical profiles at x=450 ---')
for x in [380, 400, 430, 448, 450, 470, 500, 520]:
    col=a[:,x]
    mask=(col[:,0]-col[:,2] > 55) & (col[:,0] < 228)
    print('x',x,'gold runs',runs(mask)[:12])

print('--- horizontal y=170 detail x=340..570 ---')
for x in range(340, 571):
    p=a[170,x]
    print(x, p[0],p[1],p[2], end=' | ')
print()
print('--- vertical x=450 detail y=50..300 ---')
for y in range(50, 301):
    p=a[y,450]
    print(y, p[0],p[1],p[2], end=' | ')
print()

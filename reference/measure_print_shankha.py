from PIL import Image, ImageDraw, ImageFont
import numpy as np
from collections import deque
im = Image.open('assets/frames/shankha-mandala.jpg').convert('RGB')
a = np.asarray(im).astype(float)
mx=a.max(2); mn=a.min(2); sat=(mx-mn)/np.maximum(mx,1)
lum=0.2126*a[:,:,0]+0.7152*a[:,:,1]+0.0722*a[:,:,2]

# BFS beige interior in print copy, seed at print row 460, col 794
cand=(sat<0.30)&(lum>165)
H,W=cand.shape
seen=np.zeros((H,W),bool); q=deque([(460,794)]); seen[460,794]=True
while q:
    y,x=q.popleft()
    for dy,dx in ((1,0),(-1,0),(0,1),(0,-1)):
        yy,xx=y+dy,x+dx
        if 0<=yy<H and 0<=xx<W and not seen[yy,xx] and cand[yy,xx]:
            seen[yy,xx]=True; q.append((yy,xx))
comp=seen.copy(); comp[:200,:]=False; comp[800:,:]=False; comp[:,:500]=False; comp[:,1100:]=False
ys,xs=np.where(comp)
print('interior print bbox',xs.min(),xs.max(),ys.min(),ys.max())
print('interior CSS bbox',xs.min()/2,xs.max()/2,ys.min()/2,ys.max()/2,'size',(xs.max()-xs.min()+1)/2,(ys.max()-ys.min()+1)/2)
print('interior CSS center',(xs.min()+xs.max()+1)/4,(ys.min()+ys.max()+1)/4)
# ring gold bbox in print, excluding conches x 600..1000
gold=(sat>0.34)&(lum<235)
sub=gold[200:700,600:1000]
ys,xs=np.where(sub)
print('ring print bbox',xs.min()+600,xs.max()+600,ys.min()+200,ys.max()+200)
print('ring CSS bbox',(xs.min()+600)/2,(xs.max()+600)/2,(ys.min()+200)/2,(ys.max()+200)/2)
# conches
for x0,x1 in ((420,600),(980,1160)):
    sub=gold[300:650,x0:x1]; ys,xs=np.where(sub)
    print('conch print bbox',xs.min()+x0,xs.max()+x0,ys.min()+300,ys.max()+300,'CSS',(xs.min()+x0)/2,(xs.max()+x0)/2,(ys.min()+300)/2,(ys.max()+300)/2)
# inner rules: find dark vertical lines in a clean row, and horizontal lines in a clean col
def runs(mask):
    out=[];s=None
    for i,m in enumerate(mask):
        if m and s is None:s=i
        if not m and s is not None:out.append((s,i-1));s=None
    if s is not None:out.append((s,len(mask)-1))
    return out
row=a[1200]; mask=(row[:,0]-row[:,2]>55)&(row[:,0]<225)
print('row1200 gold runs',[r for r in runs(mask) if r[1]-r[0]<20])
col=a[:,400]; mask=(col[:,0]-col[:,2]>55)&(col[:,0]<225)
print('col400 gold runs',[r for r in runs(mask) if r[1]-r[0]<20])

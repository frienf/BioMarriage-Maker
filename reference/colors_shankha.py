from PIL import Image
import numpy as np
im = Image.open('reference/shankha-mandala.jpg').convert('RGB')
a = np.asarray(im).astype(int)
lum = 0.2126*a[:,:,0]+0.7152*a[:,:,1]+0.0722*a[:,:,2]
mx=a.max(axis=2); mn=a.min(axis=2)
sat=(mx-mn)/np.maximum(mx,1)

def median_patch(x0,y0,x1,y1):
    p=a[y0:y1,x0:x1].reshape(-1,3)
    return tuple(int(v) for v in np.median(p,axis=0)), tuple(int(v) for v in np.mean(p,axis=0))
for box in [(250,600,650,800),(300,400,600,600),(300,850,600,1000),(120,300,250,900),(650,300,780,900)]:
    print('patch',box,'median/mean',median_patch(*box))

# darkest pixels
flat = lum.reshape(-1)
idx = np.argsort(flat)[:40]
for i in idx[:20]:
    y,x = divmod(i, lum.shape[1])
    print('dark',x,y,tuple(a[y,x]),round(flat[i],1),round(sat[y,x],2))
# darkest in conch region
for name,(x0,y0,x1,y1) in {'conchL':(250,150,320,260),'conchR':(575,150,645,260),'ring':(330,95,555,320),'border':(0,0,896,1200)}.items():
    reg=lum[y0:y1,x0:x1]
    i=np.argmin(reg); y,x=divmod(i,reg.shape[1])
    print(name,'darkest', (x+x0,y+y0), tuple(a[y+y0,x+x0]), round(reg[y,x],1), 'sat',round(sat[y+y0,x+x0],2))
# median of very saturated/gold pixels in conch
for name,(x0,y0,x1,y1) in {'conchL':(250,150,320,260),'conchR':(575,150,645,260),'ring':(330,95,555,320)}.items():
    reg=a[y0:y1,x0:x1].reshape(-1,3)
    l=0.2126*reg[:,0]+0.7152*reg[:,1]+0.0722*reg[:,2]
    s=(reg.max(axis=1)-reg.min(axis=1))/np.maximum(reg.max(axis=1),1)
    m=(s>0.45)&(l<200)
    print(name,'gold median',tuple(int(v) for v in np.median(reg[m],axis=0)),'n',m.sum())
# rule samples
for x,y in [(81,600),(82,600),(813,600),(814,600),(400,79),(400,80),(400,1119),(400,1120)]:
    print('rule',x,y,tuple(a[y,x]))

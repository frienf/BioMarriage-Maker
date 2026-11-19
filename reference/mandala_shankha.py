from PIL import Image, ImageFilter
import numpy as np
im = Image.open('reference/shankha-mandala.jpg').convert('RGB')
a=np.asarray(im).astype(float)
g=np.asarray(im.convert('L')).astype(float)
bg=np.asarray(im.convert('L').filter(ImageFilter.GaussianBlur(25))).astype(float)
d=bg-g  # positive where art is darker than local background
# central field only
for t in [2,3,4,5,6,8,10]:
    m=(d>t)
    m[:320,:]=False; m[1010:,:]=False; m[:,:120]=False; m[:,780:]=False
    ys,xs=np.where(m)
    if len(xs): print('t',t,'bbox',xs.min(),ys.min(),xs.max(),ys.max(),'count',len(xs))
# mandala bbox at t=2.5
m=(d>2.5); m[:320,:]=False; m[1010:,:]=False; m[:,:120]=False; m[:,780:]=False
ys,xs=np.where(m); print('mandala bbox', xs.min(),ys.min(),xs.max(),ys.max())
# darkest local contrast pixels (art lines) in the text area
sub=d[330:1110,90:805]
idx=np.argsort(sub.reshape(-1))[::-1][:30]
for i in idx[:15]:
    y,x=divmod(i,sub.shape[1]); y+=330; x+=90
    print('line',x,y,'rgb',tuple(a[y,x].astype(int)),'d',round(sub[y-330,x-90],1))

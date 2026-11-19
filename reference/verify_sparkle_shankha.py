from PIL import Image
import numpy as np
src=Image.open('reference/shankha-mandala.jpg').convert('RGB')
out=Image.open('assets/frames/shankha-mandala.jpg').convert('RGB')
# map source box to print box: print = (41 + x*1506/896, 115 + y*1506/896)
s=1506/896
def m(x,y): return (41+x*s, 115+y*s)
box_src=(790,1090,890,1190)
x0,y0=m(box_src[0],box_src[1]); x1,y1=m(box_src[2],box_src[3])
print('print box',x0,y0,x1,y1)
a=np.asarray(out.crop((int(x0),int(y0),int(x1),int(y1))).convert('RGB')).astype(int)
# whiteness / sparkle signature: bright and low R-B
white=(a[:,:,0]>225)&(a[:,:,1]>210)&((a[:,:,0]-a[:,:,2])<45)
print('bright low-sat pixels in repaired region:', int(white.sum()), 'of', white.size)
if white.sum():
    ys,xs=np.where(white); print('bbox',xs.min(),ys.min(),xs.max(),ys.max())
# compare repaired print region with mirrored left source region, both at same print scale
# target print region x0..x1; source mirror maps print x -> 2*41+1506 - x? image left edge 41, right 1547, axis 794
xm0=2*794-x1; xm1=2*794-x0
mir=out.crop((int(xm0),int(y0),int(xm1),int(y1))).transpose(Image.FLIP_LEFT_RIGHT)
d=np.abs(np.asarray(out.crop((int(x0),int(y0),int(x1),int(y1))).convert('RGB')).astype(int)-np.asarray(mir).astype(int))
print('mirror diff mean/max',d.mean(),d.max())
# save comparison at 4x
w=int(x1-x0); h=int(y1-y0)
comp=Image.new('RGB',(w*2+8,h),(255,255,255))
comp.paste(out.crop((int(x0),int(y0),int(x1),int(y1))),(0,0))
comp.paste(mir,(w+8,0))
comp=comp.resize((comp.width*4,comp.height*4),Image.NEAREST)
comp.save('reference/shankha-sparkle-after-vs-mirror-4x.png')
print('saved')

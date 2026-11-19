from PIL import Image, ImageDraw
im = Image.open('assets/frames/shankha-mandala.jpg')
x0,y0,x1,y1=1330,1900,1588,2246
s=4
c=im.crop((x0,y0,x1,y1)).resize(((x1-x0)*s,(y1-y0)*s), Image.LANCZOS)
d=ImageDraw.Draw(c)
for x in range(x0,x1+1,10):
    X=(x-x0)*s
    d.line([(X,0),(X,c.height)], fill=(255,0,0) if x%50==0 else (255,180,180), width=1)
    if x%50==0: d.text((X+2,2),str(x),fill=(255,0,0))
for y in range(y0,y1+1,10):
    Y=(y-y0)*s
    d.line([(0,Y),(c.width,Y)], fill=(0,0,255) if y%50==0 else (180,180,255), width=1)
    if y%50==0: d.text((2,Y+1),str(y),fill=(0,0,255))
c.save('reference/shankha_print_br_grid4x.png')
print(c.size)

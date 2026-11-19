from PIL import Image, ImageDraw
im = Image.open('reference/shankha-mandala.jpg').convert('RGB')
x0,y0,x1,y1=770,1080,896,1200
s=6
c=im.crop((x0,y0,x1,y1)).resize(((x1-x0)*s,(y1-y0)*s), Image.LANCZOS)
d=ImageDraw.Draw(c)
for x in range(x0,x1+1,5):
    X=(x-x0)*s; col=(255,0,0) if x%20==0 else (255,160,160)
    d.line([(X,0),(X,c.height)],fill=col,width=1)
    if x%20==0: d.text((X+2,2),str(x),fill=(255,0,0))
for y in range(y0,y1+1,5):
    Y=(y-y0)*s; col=(0,0,255) if y%20==0 else (160,160,255)
    d.line([(0,Y),(c.width,Y)],fill=col,width=1)
    if y%20==0: d.text((2,Y+1),str(y),fill=(0,0,255))
c.save('reference/shankha_sparkle_grid6x.png')
print(c.size)

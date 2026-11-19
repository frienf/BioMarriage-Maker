from PIL import Image, ImageDraw
im=Image.open('reference/shankha-frame-794.jpg').convert('RGB')
d=ImageDraw.Draw(im)
# slot (inside innermost gold rim)
d.ellipse([333.5,167,461.5,295], outline=(255,0,0), width=1)
# ring outer
d.ellipse([306.5,140.5,488,322], outline=(0,128,255), width=1)
# conches
for box in [(235,189.5,287.5,271.5),(506.5,189.5,559,272)]:
    d.rectangle(box, outline=(0,180,0), width=1)
# inner rule
d.rectangle([89,124.3,704,998.3], outline=(160,0,160), width=1)
# text box
d.rectangle([98,339,695,990], outline=(255,128,0), width=1)
# mandala bbox
d.rectangle([140,343,637,886], outline=(0,200,200), width=1)
im=im.resize((1588,2246), Image.LANCZOS)
im.save('reference/shankha-measure-overlay.jpg',quality=92)
print('ok')

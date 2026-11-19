from PIL import Image, ImageDraw, ImageFilter

BOX = (650, 1050, 214, 182)   # x0, y0, w, h (abs)
x0, y0, bw, bh = BOX
cx, cy = 801 - x0, 1174 - y0
mask = Image.new('L', (bw, bh), 0)
d = ImageDraw.Draw(mask)
# ellipse generously covering the 4-pointed sparkle incl. faint shoulders/tails
d.ellipse([cx - 38, cy - 31, cx + 38, cy + 31], fill=255)
mask = mask.filter(ImageFilter.MaxFilter(9))     # ~4 px dilation
mask = mask.filter(ImageFilter.GaussianBlur(2))  # feather the paste edge
mask.save('reference/jagannath-dark-sparkle-mask.png')
print('mask saved', mask.size)
mask.resize((bw * 4, bh * 4), Image.NEAREST).save('reference/sparkle-mask-final4.png')

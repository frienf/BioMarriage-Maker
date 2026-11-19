from PIL import Image, ImageDraw, ImageFilter

# Box matches the mirror-extraction window in prepare-frames.ts
BOX = (650, 1050, 214, 182)   # x0, y0, w, h (abs)
x0, y0, bw, bh = BOX
cx, cy = 801.5 - x0, 1173.5 - y0
R = 33        # tip radius (generous: covers the sparkle + its faint halo)
Wc = 10       # waist offset along x/y (waist radius ~14)
pts = [
    (cx, cy - R),          # top tip
    (cx + Wc, cy - Wc),    # NE waist
    (cx + R, cy),          # right tip
    (cx + Wc, cy + Wc),    # SE waist
    (cx, cy + R),          # bottom tip
    (cx - Wc, cy + Wc),    # SW waist
    (cx - R, cy),          # left tip
    (cx - Wc, cy - Wc),    # NW waist
]
mask = Image.new('L', (bw, bh), 0)
d = ImageDraw.Draw(mask)
d.polygon(pts, fill=255)
mask = mask.filter(ImageFilter.MaxFilter(7))    # ~3 px dilation
mask = mask.filter(ImageFilter.GaussianBlur(2)) # feather
mask.save('reference/jagannath-dark-sparkle-mask.png')
print('mask saved', mask.size)
mask.resize((bw * 4, bh * 4), Image.NEAREST).save('reference/sparkle-mask-final3.png')

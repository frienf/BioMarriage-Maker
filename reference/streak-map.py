from PIL import Image

a = Image.open('reference/jagannath-dark.jpg').convert('RGB')
p = Image.open('assets/frames/jagannath-dark.jpg').convert('RGB')
s = 1508 / 864
for (sx, sy) in [(770, 1178), (775, 1185), (780, 1190), (768, 1182), (762, 1176)]:
    px = round(40 + sx * s)
    py = round(48 + sy * s)
    print('src', (sx, sy), a.getpixel((sx, sy)), '-> print', (px, py), p.getpixel((px, py)))

from PIL import Image

src = Image.open('reference/jagannath-dark.jpg')
print_ = Image.open('assets/frames/jagannath-dark.jpg')
# The streak in the print is around abs (1350-1420, 1990-2055). Map back:
# print: art placed at (40,48), scale 1508/864 = 1.7454 (print px per source px)
s = 1508 / 864
print('scale', s)
for px in [(1355, 1995), (1390, 2020), (1410, 2050)]:
    sx = (px[0] - 40) / s
    sy = (px[1] - 48) / s
    print('print', px, '-> source', round(sx, 1), round(sy, 1))
# crop the source at the corresponding location: source ~ (752,1118)-(795,1152)? that seems off; show big region
crop = src.crop((750, 1170, 830, 1225))
crop = crop.resize((crop.width * 12, crop.height * 12), Image.LANCZOS)
crop.save('reference/source-streak.png')
print('saved source-streak.png')

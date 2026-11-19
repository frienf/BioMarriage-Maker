from PIL import Image, ImageDraw, ImageFont

im = Image.open('reference/jagannath-dark.jpg').convert('RGB')
# left half of sparkle, fine grid
box = (755, 1140, 805, 1125 + 80)
box = (755, 1140, 805, 1220)
scale = 14
crop = im.crop(box)
crop = crop.resize((crop.width * scale, crop.height * scale), Image.LANCZOS)
d = ImageDraw.Draw(crop)
try:
    font = ImageFont.truetype('arial.ttf', 11)
except Exception:
    font = ImageFont.load_default()
for x in range(box[0], box[2] + 1, 2):
    X = (x - box[0]) * scale
    color = (255, 0, 0) if x % 10 == 0 else (110, 0, 0)
    d.line([(X, 0), (X, crop.height)], fill=color, width=1)
    if x % 4 == 0:
        d.text((X + 1, 1), str(x), fill=(255, 90, 90), font=font)
for y in range(box[1], box[3] + 1, 2):
    Y = (y - box[1]) * scale
    color = (0, 90, 255) if y % 10 == 0 else (0, 45, 140)
    d.line([(0, Y), (crop.width, Y)], fill=color, width=1)
    if y % 4 == 0:
        d.text((1, Y + 1), str(y), fill=(90, 150, 255), font=font)
crop.save('reference/sparkle-left-grid.png')
print(crop.size)

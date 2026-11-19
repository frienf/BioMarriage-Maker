from PIL import Image, ImageDraw, ImageFont

im = Image.open('reference/jagannath-dark.jpg').convert('RGB')
box = (560, 60, 864, 340)
scale = 4
crop = im.crop(box)
crop = crop.resize((crop.width * scale, crop.height * scale), Image.LANCZOS)
d = ImageDraw.Draw(crop)
try:
    font = ImageFont.truetype('arial.ttf', 14)
except Exception:
    font = ImageFont.load_default()
for x in range(box[0], box[2] + 1, 20):
    X = (x - box[0]) * scale
    d.line([(X, 0), (X, crop.height)], fill=(255, 0, 0), width=1)
    d.text((X + 1, 2), str(x), fill=(255, 80, 80), font=font)
for y in range(box[1], box[3] + 1, 20):
    Y = (y - box[1]) * scale
    d.line([(0, Y), (crop.width, Y)], fill=(0, 80, 255), width=1)
    d.text((2, Y + 1), str(y), fill=(80, 140, 255), font=font)
crop.save('reference/triage-opening-grid.png')
print(crop.size)

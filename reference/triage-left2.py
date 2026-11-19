from PIL import Image, ImageDraw, ImageFont

im = Image.open('reference/jagannath-dark.jpg').convert('RGB')
box = (30, 330, 80, 560)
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
    if x % 5 == 0:
        d.text((X + 1, 1), str(x), fill=(255, 90, 90), font=font)
crop.save('reference/triage-left-grid.png')
print(crop.size)

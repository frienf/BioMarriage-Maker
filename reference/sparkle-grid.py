from PIL import Image, ImageDraw, ImageFont

im = Image.open('reference/jagannath-dark.jpg').convert('RGB')
box = (720, 1090, 845, 1215)
scale = 9
crop = im.crop(box)
crop = crop.resize((crop.width * scale, crop.height * scale), Image.LANCZOS)
d = ImageDraw.Draw(crop)
try:
    font = ImageFont.truetype('arial.ttf', 12)
except Exception:
    font = ImageFont.load_default()
for x in range(box[0], box[2] + 1, 10):
    X = (x - box[0]) * scale
    color = (255, 0, 0) if x % 20 == 0 else (110, 0, 0)
    d.line([(X, 0), (X, crop.height)], fill=color, width=1)
    d.text((X + 1, 1), str(x), fill=(255, 90, 90), font=font)
for y in range(box[1], box[3] + 1, 10):
    Y = (y - box[1]) * scale
    color = (0, 90, 255) if y % 20 == 0 else (0, 45, 140)
    d.line([(0, Y), (crop.width, Y)], fill=color, width=1)
    d.text((1, Y + 1), str(y), fill=(90, 150, 255), font=font)
crop.save('reference/sparkle-grid.png')
print(crop.size)

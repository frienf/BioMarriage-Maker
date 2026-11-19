from PIL import Image, ImageDraw, ImageFont

im = Image.open('assets/frames/jagannath-dark.jpg').convert('RGB')
for tag, box in [('right', (1318, 290, 1360, 470)), ('top', (1120, 250, 1260, 300))]:
    scale = 12
    crop = im.crop(box)
    crop = crop.resize((crop.width * scale, crop.height * scale), Image.LANCZOS)
    d = ImageDraw.Draw(crop)
    try:
        font = ImageFont.truetype('arial.ttf', 10)
    except Exception:
        font = ImageFont.load_default()
    if tag == 'right':
        for y in range(box[1], box[3] + 1, 10):
            Y = (y - box[1]) * scale
            d.line([(0, Y), (crop.width, Y)], fill=(0, 90, 255), width=1)
            d.text((1, Y + 1), str(y), fill=(90, 150, 255), font=font)
        for x in range(box[0], box[2] + 1, 2):
            X = (x - box[0]) * scale
            d.line([(X, 0), (X, crop.height)], fill=(120, 0, 0), width=1)
            if x % 4 == 0:
                d.text((X + 1, 1), str(x), fill=(255, 90, 90), font=font)
    crop.save(f'reference/frame-{tag}-edge.png')
    print(tag, crop.size)

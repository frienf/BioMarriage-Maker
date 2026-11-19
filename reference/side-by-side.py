from PIL import Image, ImageDraw, ImageFont

src = Image.open('reference/jagannath-dark.jpg')   # 864x1232
hi = Image.open('reference/dark-hi.png')            # 1588x2246 (2x of 794x1123)
hi = hi.resize((794, 1123), Image.LANCZOS)
H = max(src.height, 1123)
W = src.width + 794 + 24
canvas = Image.new('RGB', (W, H), (255, 255, 255))
canvas.paste(src, (0, 0))
canvas.paste(hi, (src.width + 24, 0))
d = ImageDraw.Draw(canvas)
try:
    font = ImageFont.truetype('arial.ttf', 16)
except Exception:
    font = ImageFont.load_default()
d.text((8, H - 26), 'source (864x1232)', fill=(255, 0, 0), font=font)
d.text((src.width + 32, H - 26), 'jagannath-dark sample (hi)', fill=(255, 0, 0), font=font)
canvas.thumbnail((900, 1280))
canvas.save('reference/jagannath-dark-side-by-side.jpg', quality=90)
print(canvas.size)

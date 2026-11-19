from PIL import Image

im = Image.open('reference/dark-photo.png')  # 1588x2246 (2x of 794x1123)
print(im.size)
# slot CSS x523.5 y143 -> 2x: (1047,286); w282 h394
for tag, box in [
    ('left', (1020, 560, 1100, 760)),
    ('right', (1280, 560, 1360, 760)),
    ('top', (1130, 255, 1280, 330)),
    ('bottom', (1130, 650, 1280, 720)),
    ('tl', (1020, 260, 1150, 370)),
]:
    crop = im.crop(box)
    crop = crop.resize((crop.width * 6, crop.height * 6), Image.LANCZOS)
    crop.save(f'reference/slot-{tag}-6x.png')
print('ok')

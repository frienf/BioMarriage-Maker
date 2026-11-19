from PIL import Image

im = Image.open('reference/jagannath-dark.jpg')
W, H = im.size
# bottom-right corner crop
for name, box in [('br', (700, 1080, 864, 1232)), ('bl', (0, 1080, 170, 1232)), ('tr', (560, 60, 864, 340)), ('head', (250, 60, 620, 330))]:
    crop = im.crop(box)
    scale = 4
    crop = crop.resize((crop.width * scale, crop.height * scale), Image.LANCZOS)
    crop.save(f'reference/triage-{name}-4x.png')
    print(name, box, '->', crop.size)

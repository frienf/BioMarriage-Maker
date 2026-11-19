from PIL import Image
im = Image.open('reference/shankha-mandala.jpg')
for name, box in {
 'bottom_strip_a': (0, 1120, 300, 1200),
 'bottom_strip_b': (300, 1120, 600, 1200),
 'bottom_strip_c': (596, 1120, 896, 1200),
 'top_strip_a': (0, 0, 300, 90),
}.items():
    c = im.crop(box)
    c = c.resize((c.width * 6, c.height * 6), Image.NEAREST)
    c.save(f'reference/shankha_{name}_6x.png')
    print(name, c.size)

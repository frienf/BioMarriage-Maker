from PIL import Image
im = Image.open('reference/shankha-mandala.jpg')
crops = {
 'top_border': (0, 0, 896, 110, 2),
 'left_border': (0, 0, 120, 600, 3),
 'right_border': (776, 0, 896, 600, 3),
 'bottom_border': (0, 1040, 896, 1200, 2),
 'sparkle_br': (700, 1040, 896, 1200, 4),
 'photo_group': (230, 40, 670, 320, 3),
}
for name, (x0, y0, x1, y1, s) in crops.items():
    c = im.crop((x0, y0, x1, y1))
    c = c.resize((c.width * s, c.height * s), Image.LANCZOS)
    c.save(f'reference/shankha_{name}.png')
    print(name, c.size)

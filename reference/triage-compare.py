from PIL import Image

for slug in ['jagannath', 'jagannath-mandir']:
    im = Image.open(f'assets/frames/{slug}.jpg')
    im.thumbnail((500, 710))
    im.save(f'reference/compare-{slug}.jpg', quality=88)
    print(slug, im.size)

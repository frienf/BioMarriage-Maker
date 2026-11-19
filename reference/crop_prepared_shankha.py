from PIL import Image
im = Image.open('assets/frames/shankha-mandala.jpg')
# print copy is 2x CSS; crops in print px
crops = {
 'print_ring_200': (620, 250, 1060, 700, 2),
 'print_sparkle_400': (1480, 2020, 1588, 2246, 4),
 'print_top_left_200': (40, 100, 500, 360, 2),
 'print_bottom_left_200': (40, 2020, 500, 2246, 2),
}
for name,(x0,y0,x1,y1,s) in crops.items():
    c=im.crop((x0,y0,x1,y1)).resize(((x1-x0)*s,(y1-y0)*s), Image.LANCZOS)
    c.save(f'reference/shankha_{name}.png')
    print(name,c.size)

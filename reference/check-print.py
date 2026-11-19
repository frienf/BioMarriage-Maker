from PIL import Image

im = Image.open('assets/frames/jagannath-dark.jpg')
print(im.size)
# bottom-right corner of the print copy at 4x
crop = im.crop((1250, 1820, 1588, 2246))
crop = crop.resize((crop.width * 4, crop.height * 4), Image.LANCZOS)
crop.save('reference/print-br-4x.png')
# full print copy downscaled for overview
im2 = im.copy()
im2.thumbnail((500, 710))
im2.save('reference/print-overview.jpg', quality=88)
print('done')

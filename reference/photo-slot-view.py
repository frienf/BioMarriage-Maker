from PIL import Image

im = Image.open('reference/dark-photo.png')
print(im.size)
# slot at CSS (523.5,143) w141 h197 -> in a 794x1123 clip scaled by 2: (1047,286) w282 h394
slot = im.crop((1047, 286, 1047 + 282, 286 + 394))
slot = slot.resize((282 * 3, 394 * 3), Image.LANCZOS)
slot.save('reference/dark-photo-slot-3x.png')
# full page downscaled overview
im.thumbnail((500, 710))
im.save('reference/dark-photo-overview.jpg', quality=90)
print('ok')

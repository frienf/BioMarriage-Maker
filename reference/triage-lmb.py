from PIL import Image

im = Image.open('reference/jagannath-dark.jpg')
# left border, full height, narrow slice
crop = im.crop((0, 300, 130, 900))
crop = crop.resize((crop.width * 3, crop.height * 3), Image.LANCZOS)
crop.save('reference/triage-left-border.png')
# bottom border, full width, narrow slice
crop = im.crop((0, 1100, 864, 1232))
crop = crop.resize((crop.width * 2, crop.height * 2), Image.LANCZOS)
crop.save('reference/triage-bottom-border.png')
print('done')

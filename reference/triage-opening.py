from PIL import Image

im = Image.open('reference/jagannath-dark.jpg')
box = (600, 70, 840, 330)
crop = im.crop(box)
crop = crop.resize((crop.width * 5, crop.height * 5), Image.LANCZOS)
crop.save('reference/triage-opening-5x.png')
print(crop.size)

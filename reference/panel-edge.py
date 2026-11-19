from PIL import Image

im = Image.open('assets/frames/jagannath-dark.jpg')
crop = im.crop((1030, 270, 1125, 365))
crop = crop.resize((crop.width * 12, crop.height * 12), Image.LANCZOS)
crop.save('reference/panel-edge-tl.png')
print(crop.size)

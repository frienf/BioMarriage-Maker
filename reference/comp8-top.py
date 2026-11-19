from PIL import Image

im = Image.open('reference/jagannath-dark.jpg')
crop = im.crop((750, 1040, 845, 1135))
crop = crop.resize((crop.width * 10, crop.height * 10), Image.LANCZOS)
crop.save('reference/comp8-top.png')
print(crop.size)

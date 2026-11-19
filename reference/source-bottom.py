from PIL import Image

src = Image.open('reference/jagannath-dark.jpg')
crop = src.crop((700, 1175, 864, 1232))
crop = crop.resize((crop.width * 12, crop.height * 12), Image.LANCZOS)
crop.save('reference/source-bottom.png')
print(crop.size)

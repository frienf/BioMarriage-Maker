from PIL import Image

pnt = Image.open('assets/frames/jagannath-dark.jpg')
crop = pnt.crop((1250, 1820, 1588, 2246))
crop = crop.resize((crop.width * 4, crop.height * 4), Image.LANCZOS)
crop.save('reference/print-br-4x-v2.png')
print(crop.size)

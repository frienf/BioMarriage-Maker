from PIL import Image

src = Image.open('reference/jagannath-dark.jpg')
# mirrored location of the streak: source x' = 863 - x
crop = src.crop((55, 1165, 105, 1215))
crop = crop.resize((crop.width * 16, crop.height * 16), Image.LANCZOS)
crop.save('reference/streak-bl.png')
print(crop.size)

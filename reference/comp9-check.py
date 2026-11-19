from PIL import Image

im = Image.open('reference/jagannath-dark.jpg')
# region around local x 79-82, y 45-94 of box (650,1050) -> abs (729,1095)-(732,1144)
crop = im.crop((700, 1080, 800, 1160))
crop = crop.resize((crop.width * 8, crop.height * 8), Image.LANCZOS)
crop.save('reference/comp9-check.png')
print(crop.size)

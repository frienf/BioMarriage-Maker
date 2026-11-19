from PIL import Image

mask = Image.open('reference/jagannath-dark-sparkle-mask.png').convert('L')
mask.resize((mask.width * 4, mask.height * 4), Image.NEAREST).save('reference/sparkle-mask-final.png')
print(mask.size)

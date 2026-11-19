from PIL import Image

src = Image.open('reference/jagannath-dark.jpg')
pnt = Image.open('assets/frames/jagannath-dark.jpg')
c1 = pnt.crop((1380, 1980, 1530, 2145))
c1 = c1.resize((c1.width * 8, c1.height * 8), Image.LANCZOS)
c1.save('reference/streak-print.png')
c2 = src.crop((765, 1105, 852, 1200))
c2 = c2.resize((c2.width * 8, c2.height * 8), Image.LANCZOS)
c2.save('reference/streak-source.png')
print('ok')

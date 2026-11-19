from PIL import Image

pnt = Image.open('assets/frames/jagannath-dark.jpg')
# Jagannath medallion: print coords = art offset (40,48) + source*1.7454
# source medallion ~ (330..540, 95..300) -> print ~ (616..982, 214..572)
crop = pnt.crop((600, 200, 1000, 580))
crop = crop.resize((crop.width * 2, crop.height * 2), Image.LANCZOS)
crop.save('reference/print-face-200.png')
# border line detail: left side mid
crop = pnt.crop((60, 900, 150, 1120))
crop = crop.resize((crop.width * 4, crop.height * 4), Image.LANCZOS)
crop.save('reference/print-border-400.png')
print('done')

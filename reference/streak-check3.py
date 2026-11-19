from PIL import Image

src = Image.open('reference/jagannath-dark.jpg')
pnt = Image.open('assets/frames/jagannath-dark.jpg')
c_src = src.crop((755, 1140, 810, 1210))
c_src = c_src.resize((c_src.width * 14, c_src.height * 14), Image.LANCZOS)
c_src.save('reference/streak-src2.png')
c_pnt = pnt.crop((1375, 2040, 1470, 2165))
c_pnt = c_pnt.resize((c_pnt.width * 14, c_pnt.height * 14), Image.LANCZOS)
c_pnt.save('reference/streak-pnt2.png')
print('ok')

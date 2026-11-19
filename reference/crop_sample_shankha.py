from PIL import Image
im=Image.open('reference/shankha-sample-en-photo.jpg')
# screenshot is 794x1123? actual dimensions
print(im.size)
c=im.crop((320,150,475,310)).resize((620,640), Image.NEAREST)
c.save('reference/shankha-photo-opening-4x.png')
im2=Image.open('reference/shankha-sample-en.jpg')
c2=im2.crop((320,150,475,310)).resize((620,640), Image.NEAREST)
c2.save('reference/shankha-empty-opening-4x.png')
print('ok')

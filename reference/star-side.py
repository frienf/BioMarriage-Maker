from PIL import Image

im = Image.open('reference/jagannath-dark.jpg')
# BR 8-pointed corner star, above the sparkle: abs ~ (770,1050)-(845,1135)
br = im.crop((770, 1048, 845, 1135))
# mirrored counterpart in BL: abs x' = 863 - x; BL region = (863-844, 1048)-(863-770+1, 1135) = (19,1048)-(94,1135)
bl = im.crop((19, 1048, 94, 1135)).transpose(Image.FLIP_LEFT_RIGHT)
canvas = Image.new('RGB', (br.width + bl.width + 16, br.height), (255, 0, 0))
canvas.paste(bl, (0, 0))
canvas.paste(br, (bl.width + 16, 0))
canvas = canvas.resize((canvas.width * 8, canvas.height * 8), Image.NEAREST)
canvas.save('reference/star-side-by-side.png')
print('saved', canvas.size)

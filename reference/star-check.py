from PIL import Image
import numpy as np

im = Image.open('reference/jagannath-dark.jpg').convert('RGB')
a = np.asarray(im).astype(np.int32)
H, W = a.shape[:2]
# compare BR corner star with mirrored BL corner star
for (x0, y0, x1, y1) in [(757, 1050, 831, 1135), (770, 1060, 831, 1120), (730, 1100, 840, 1205)]:
    br = a[y0:y1, x0:x1]
    mx0 = W - 1 - x1 + 1   # mirror source left
    bl = a[y0:y1, mx0:mx0 + (x1 - x0)][:, ::-1]
    d = np.abs(br - bl)
    print(f'region abs x{x0}-{x1} y{y0}-{y1}: mean abs diff {d.mean():.2f}, max {d.max()}, px>60 {int((d.sum(2) > 60).sum())}/{d.shape[0]*d.shape[1]}')
# show the two star crops side by side
from PIL import Image as PImage
br = im.crop((740, 1040, 850, 1140))
mx0 = 864 - 850  # W-1 - x1 + 1 = 864-850 = 14? recompute: x1=850 -> left = 864-1-850+1 = 14
mx0 = 864 - 1 - 850 + 1
bl = im.crop((mx0, 1040, mx0 + 110, 1140)).transpose(PImage.FLIP_LEFT_RIGHT)
canvas = PImage.new('RGB', (br.width + bl.width + 20, br.height), (255, 0, 0))
canvas.paste(bl, (0, 0))
canvas.paste(br, (bl.width + 20, 0))
canvas = canvas.resize((canvas.width * 5, canvas.height * 5), PImage.LANCZOS)
canvas.save('reference/star-compare.png')
print('saved star-compare.png', canvas.size)

from PIL import Image
import numpy as np

im = Image.open('reference/jagannath-dark.jpg').convert('RGB')
a = np.asarray(im).astype(np.int32)
box = (650, 1050, 864, 1232)
x0, y0, x1, y1 = box
br = a[y0:y1, x0:x1]
bl = a[y0:y1, 0:x1 - x0][:, ::-1]
diff = np.abs(br - bl).sum(2)
mask = (diff > 45).astype(np.uint8) * 255
out = np.dstack([mask] * 3)
Image.fromarray(out).resize((out.shape[1] * 4, out.shape[0] * 4), Image.NEAREST).save('reference/sparkle-mask-raw.png')
print('saved', out.shape)

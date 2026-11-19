from PIL import Image
import numpy as np

im = Image.open('reference/jagannath-dark.jpg').convert('RGB')
a = np.asarray(im).astype(np.int32)
box = (650, 1050, 864, 1232)
x0, y0, x1, y1 = box
br = a[y0:y1, x0:x1].mean(2)
bl = a[y0:y1, 0:x1 - x0][:, ::-1].mean(2)
d = br - bl
print('br mean', br.mean().round(2), 'bl mean', bl.mean().round(2), 'diff mean', d.mean().round(3), 'median', np.median(d).round(3), 'std', d.std().round(2))
print('diff percentiles:', [round(np.quantile(d, q), 2) for q in [0.5, 0.75, 0.9, 0.95, 0.99]])
# look at the whole left half vs right half of the source for gradient
full = a.mean(2)
print('left half mean', full[:, :432].mean().round(2), 'right half mean', full[:, 432:].mean().round(2))
print('top mean', full[:616].mean().round(2), 'bottom mean', full[616:].mean().round(2))

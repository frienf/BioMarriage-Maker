from PIL import Image
import numpy as np

im = Image.open('reference/jagannath-dark.jpg').convert('RGB')
a = np.asarray(im).astype(np.int32)
H, W = a.shape[:2]
lum = a.mean(2)
# panel = very bright pixels inside the opening region
reg = lum[80:330, 600:840]
mask = reg > 200
ys, xs = np.where(mask)
print('panel >200 bbox abs', xs.min()+600, xs.max()+600, ys.min()+80, ys.max()+80, 'count', mask.sum())
mask2 = reg > 150
ys, xs = np.where(mask2)
print('panel >150 bbox abs', xs.min()+600, xs.max()+600, ys.min()+80, ys.max()+80, 'count', mask2.sum())
# inner flat area: centre of opening
def stats(name, box):
    x0, y0, x1, y1 = box
    s = a[y0:y1, x0:x1].reshape(-1, 3)
    print(name, 'median', np.median(s, 0).astype(int), 'mean', s.mean(0).round(1), 'min', s.min(0), 'max', s.max(0))
stats('opening centre (680..780, 150..250)', (680, 150, 780, 250))
stats('opening centre2 (700..760, 180..230)', (700, 180, 760, 230))

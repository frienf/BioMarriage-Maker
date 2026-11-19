from PIL import Image
import numpy as np

p = np.asarray(Image.open('assets/frames/jagannath-dark.jpg').convert('RGB')).astype(np.int32)
lum = p.mean(2)
print('row   bar_candidates (lum - local_median > 45), x 1035..1135')
for y in range(268, 345, 1):
    seg = lum[y, 1035:1136].astype(np.float64)
    # moving median (window 9) as background estimate
    bg = np.array([np.median(seg[max(0, i-4):i+5]) for i in range(len(seg))])
    bump = seg - bg
    idx = np.where(bump > 42)[0]
    if len(idx):
        xs = idx + 1035
        # group contiguous
        groups = []
        start = xs[0]; prev = xs[0]
        for x in xs[1:]:
            if x - prev <= 2:
                prev = x
            else:
                groups.append((start, prev)); start = x; prev = x
        groups.append((start, prev))
        print(y, groups)

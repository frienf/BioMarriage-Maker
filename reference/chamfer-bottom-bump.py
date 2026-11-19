from PIL import Image
import numpy as np

p = np.asarray(Image.open('assets/frames/jagannath-dark.jpg').convert('RGB')).astype(np.int32)
lum = p.mean(2)
print('BOTTOM-LEFT bump analysis (bump > 42 vs local median), x 1040..1130, y 630..700:')
for y in range(630, 700, 1):
    seg = lum[y, 1040:1131].astype(np.float64)
    bg = np.array([np.median(seg[max(0, i-4):i+5]) for i in range(len(seg))])
    idx = np.where(seg - bg > 42)[0]
    if len(idx):
        xs = idx + 1040
        groups = []
        start = xs[0]; prev = xs[0]
        for x in xs[1:]:
            if x - prev <= 2:
                prev = x
            else:
                groups.append((start, prev)); start = x; prev = x
        groups.append((start, prev))
        print(y, groups)
print()
print('BOTTOM-RIGHT bump analysis, x 1280..1360, y 630..700:')
for y in range(630, 700, 1):
    seg = lum[y, 1280:1361].astype(np.float64)
    bg = np.array([np.median(seg[max(0, i-4):i+5]) for i in range(len(seg))])
    idx = np.where(seg - bg > 42)[0]
    if len(idx):
        xs = idx + 1280
        groups = []
        start = xs[0]; prev = xs[0]
        for x in xs[1:]:
            if x - prev <= 2:
                prev = x
            else:
                groups.append((start, prev)); start = x; prev = x
        groups.append((start, prev))
        print(y, groups)

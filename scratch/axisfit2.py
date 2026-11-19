import cv2
import numpy as np

img = cv2.imread('reference/shri-chakra.jpg', cv2.IMREAD_UNCHANGED).astype(np.float32)
H, W = img.shape[:2]
star = lambda x, y: (x >= 798 and x <= 872 and y >= 1108 and y <= 1171)
# for axis a, BL pixel (x',y) maps to BR pixel (a - x', y). Compare BL corner region x' 0..140 against BR x in [a-140..a]
# instead: directly compare full corner: BR[x] vs BL[a - x] for x in [756..894]
y0, y1 = 1090, 1192
for a in [888, 890, 892, 894, 895, 896, 898, 900, 902, 904]:
    diffs = []
    for y in range(y0, min(y1, H)):
        for x in range(756, 895):
            bx = a - x
            if bx < 0 or bx >= W: continue
            if star(x, y): continue
            d = np.abs(img[y, x, :] - img[y, bx, :]).sum()
            diffs.append(d)
    print('axis', a, 'mean', float(np.mean(diffs)), 'p95', float(np.percentile(diffs, 95)))

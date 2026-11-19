import cv2
import numpy as np

img = cv2.imread('reference/shri-chakra.jpg', cv2.IMREAD_UNCHANGED).astype(np.float32)
# flopped BL corner: image mirror about x = W-1 / 2; for shift measurement use raw BL and slide it
# BL lotus bbox x 21..119 (axis 70); BR lotus axis measured ~830.
# Take star-free rows y 1098..1120 (lotus apex), x range for BL [15..125] and slide-match against BR [775..900].
bl = img[1098:1121, 10:130, :]
for shift in range(-4, 9):  # shift = BR_x - BL_x_flopped mapping
    total = 0.0; n = 0
    ok = True
    for dy in range(0, 23):
        for x in range(108, 118):  # BL column (source of match)
            bx = 10 + x
            # position in the flopped copy: flop maps x -> 895 - x; but we search the raw BL against raw BR with offset
            pass
    pass
# simpler: direct template match: take BL apex template x 15..125 (110px), search in BR x 760..896 for best offset
tpl = img[1098:1121, 15:125, :]
region = img[1098:1121, 740:896, :]
best = (1e18, None)
for dx in range(0, region.shape[1] - tpl.shape[1] + 1):
    d = np.abs(region[:, dx:dx + tpl.shape[1], :] - tpl).sum()
    if d < best[0]:
        best = (d, 740 + dx)
print('best BL->BR offset (BL x15 maps to BR):', best[1])
print('implied BR axis (if BL axis 70):', best[1] + (70 - 15))
print('diff at best:', best[0])

import cv2
import numpy as np

img = cv2.imread('reference/shri-chakra.jpg', cv2.IMREAD_COLOR)
mask_gray = cv2.imread('reference/shri-chakra-sparkle-mask.png', cv2.IMREAD_UNCHANGED)
print('mask shape/channels', mask_gray.shape)
if mask_gray.ndim == 3 and mask_gray.shape[2] == 4:
    mask = (mask_gray[:, :, 3] > 100).astype(np.uint8) * 255
elif mask_gray.ndim == 3:
    mask = (mask_gray[:, :, 0] > 100).astype(np.uint8) * 255
else:
    mask = (mask_gray > 100).astype(np.uint8) * 255
# the mask is for the box {790,1100,106,92}; paste into a full-canvas mask
full = np.zeros(img.shape[:2], np.uint8)
full[1100:1192, 790:896] = mask
print('mask px', int(full.sum() // 255))
for radius, flag in [(3, cv2.INPAINT_TELEA), (5, cv2.INPAINT_TELEA), (7, cv2.INPAINT_NS)]:
    out = cv2.inpaint(img, full, radius, flag)
    cv2.imwrite(f'reference/shri-inpaint-{flag}-{radius}.png', out)
crop = slice(1100, 1192), slice(790, 896)
for radius, flag in [(3, cv2.INPAINT_TELEA), (5, cv2.INPAINT_TELEA), (7, cv2.INPAINT_NS)]:
    out = cv2.imread(f'reference/shri-inpaint-{flag}-{radius}.png')
    view = out[crop]
    view = cv2.resize(view, None, fx=9, fy=9, interpolation=cv2.INTER_NEAREST)
    name = f'TELEA{radius}' if flag == cv2.INPAINT_TELEA else f'NS{radius}'
    cv2.imwrite(f'reference/shri-inpaintview-{flag}-{radius}.png', view)
print('done')

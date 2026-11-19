from PIL import Image
import numpy as np

im = Image.open('reference/jagannath-dark.jpg').convert('RGB')
a = np.asarray(im).astype(np.int32)
H, W = a.shape[:2]
# compare BR corner with flopped BL corner, same size
box = (650, 1050, 864, 1232)   # x0,y0,x1,y1
bw, bh = box[2] - box[0], box[3] - box[1]
br = a[box[1]:box[3], box[0]:box[2]]
# mirrored source: BL region mirrored horizontally to match BR orientation
bl = a[box[1]:box[3], 0:bw]
bl_flop = bl[:, ::-1]
diff = np.abs(br - bl_flop).sum(2)
print('diff mean', diff.mean().round(2), 'max', diff.max())
ys, xs = np.where(diff > 60)
print('diff>60 count', (diff > 60).sum(), 'bbox local', xs.min(), xs.max(), ys.min(), ys.max(), 'abs', xs.min()+box[0], xs.max()+box[0], ys.min()+box[1], ys.max()+box[1])
ys, xs = np.where(diff > 120)
print('diff>120 count', (diff > 120).sum(), 'bbox abs', xs.min()+box[0], xs.max()+box[0], ys.min()+box[1], ys.max()+box[1])
# save visualization: BR, BL_flop, diff heatmap
out = np.concatenate([br, bl_flop, np.dstack([diff, diff, diff]).clip(0, 255)], axis=1).astype(np.uint8)
Image.fromarray(out).resize((out.shape[1]*4, out.shape[0]*4), Image.NEAREST).save('reference/triage-br-compare-4x.png')
print('saved reference/triage-br-compare-4x.png')

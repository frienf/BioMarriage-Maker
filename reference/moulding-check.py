from PIL import Image
import numpy as np

p = np.asarray(Image.open('assets/frames/jagannath-dark.jpg').convert('RGB')).astype(np.int32)
lum = p.mean(2)
mx = p.max(2); mn = p.min(2)
gold = (lum > 70) & ((mx - mn) > 25)  # gold-ish lines only (excludes grey panel + dark bg + white margin)

# frame zone only: x 980..1400, y 230..760 — excludes page top border (y<230) and medallion (x<980)
sub = gold[230:760, 980:1400]
rows = np.where(sub.any(axis=1))[0]
cols = np.where(sub.any(axis=0))[0]
print('frame gold y range:', rows.min() + 230, rows.max() + 230)
print('frame gold x range:', cols.min() + 980, cols.max() + 980)

# topmost gold per column near the top bar (x 1050..1330)
for x in [1080, 1130, 1180, 1230, 1280]:
    ys = np.where(gold[230:300, x])[0]
    print('x', x, 'topmost gold y', ys.min() + 230 if len(ys) else -1)
# bottommost gold per column near the bottom bar
for x in [1080, 1130, 1180, 1230, 1280]:
    ys = np.where(gold[660:740, x])[0]
    print('x', x, 'bottommost gold y', ys.max() + 660 if len(ys) else -1)
# leftmost / rightmost gold in the vertical runs
for y in [400, 500, 600]:
    xs = np.where(gold[y, 980:1100])[0]
    print('y', y, 'leftmost gold x', xs.min() + 980 if len(xs) else -1)
for y in [400, 500, 600]:
    xs = np.where(gold[y, 1280:1400])[0]
    print('y', y, 'rightmost gold x', xs.max() + 1280 if len(xs) else -1)
# opening edges (panel bright) for reference
print()
print('panel bright>180 extents (from earlier): left 1050, right 1326, top 289, bottom 678')

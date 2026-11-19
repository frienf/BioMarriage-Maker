from PIL import Image
import numpy as np

p = np.asarray(Image.open('assets/frames/jagannath-dark.jpg').convert('RGB')).astype(np.int32)
lum = p.mean(2)
mx = p.max(2); mn = p.min(2)
gold = ((lum > 70) & ((mx - mn) > 25))  # gold-ish lines (excludes grey panel and dark bg)
print('per-row frame extents (gold-ish), selected rows:')
for y in range(240, 720, 10):
    idx = np.where(gold[y, 950:1400])[0]
    if len(idx):
        print('y', y, 'x', idx.min() + 950, idx.max() + 950)
print()
print('top-left outer chamfer: rows 240-340, leftmost gold x:')
for y in range(240, 340, 4):
    idx = np.where(gold[y, 950:1130])[0]
    print('y', y, 'xL', idx.min() + 950 if len(idx) else -1)
print()
print('top-right outer chamfer: rows 240-340, rightmost gold x:')
for y in range(240, 340, 4):
    idx = np.where(gold[y, 1250:1400])[0]
    print('y', y, 'xR', idx.max() + 1250 if len(idx) else -1)
print()
print('bottom-left outer chamfer: rows 620-720:')
for y in range(620, 720, 4):
    idx = np.where(gold[y, 950:1130])[0]
    print('y', y, 'xL', idx.min() + 950 if len(idx) else -1)
print()
print('bottom-right outer chamfer: rows 620-720:')
for y in range(620, 720, 4):
    idx = np.where(gold[y, 1250:1400])[0]
    print('y', y, 'xR', idx.max() + 1250 if len(idx) else -1)
print()
# vertical extent of the frame
rows = np.where(gold[:, 1100:1300].any(axis=1))[0]
rows = rows[(rows > 150) & (rows < 800)]
print('frame gold y range in x[1100,1300]:', rows.min(), rows.max())
cols = np.where(gold[300:650, :].any(axis=0))[0]
cols = cols[(cols > 950) & (cols < 1400)]
print('frame gold x range in y[300,650]:', cols.min(), cols.max())

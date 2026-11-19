from PIL import Image
import numpy as np

im = Image.open('reference/jagannath-dark.jpg').convert('RGB')
a = np.asarray(im).astype(np.int32)
H, W = a.shape[:2]

def gold(name, box, lum_thr=110, sat_thr=30):
    x0, y0, x1, y1 = box
    s = a[y0:y1, x0:x1].reshape(-1, 3)
    mx = s.max(1); mn = s.min(1)
    keep = (s.mean(1) > lum_thr) & ((mx - mn) > sat_thr)
    if keep.sum() == 0:
        print(name, 'no gold pixels')
        return
    g = s[keep]
    print(name, 'n', len(g), 'median', np.median(g, 0).astype(int), 'mean', g.mean(0).round(1), 'min', g.min(0), 'max', g.max(0))

# border gold (top band, left band)
gold('top border gold', (100, 30, 700, 62))
gold('left border gold', (26, 150, 60, 1050))
# corner star gold
gold('BL star gold', (30, 1120, 120, 1200))
# Jagannath face lines
gold('face gold', (330, 100, 540, 300))
# opening frame gold
gold('opening frame gold', (600, 80, 830, 320))
# brightest eye fill (face eyes are filled gold circles)
gold('eye fill', (350, 165, 400, 215), lum_thr=120, sat_thr=20)

# panel centre
def stats(name, box):
    x0, y0, x1, y1 = box
    s = a[y0:y1, x0:x1].reshape(-1, 3)
    print(name, 'median', np.median(s, 0).astype(int), 'mean', s.mean(0).round(1))

stats('panel core (660..800, 150..260)', (660, 150, 800, 260))
stats('panel core2 (630..800, 110..280)', (630, 110, 800, 280))

# watermark lightest pixels (line tops)
x0, y0, x1, y1 = (200, 380, 680, 920)
s = a[y0:y1, x0:x1].reshape(-1, 3)
print('watermark zone max lum', s.mean(1).max(), 'p99.9', np.quantile(s.mean(1), 0.999).round(1))
top = s[np.argsort(s.mean(1))[-50:]]
print('watermark line sample median', np.median(top, 0).astype(int))

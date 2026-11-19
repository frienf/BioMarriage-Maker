from PIL import Image
import numpy as np

im = Image.open('reference/jagannath-dark.jpg').convert('RGB')
a = np.asarray(im).astype(np.int32)
H, W = a.shape[:2]

def stats(name, box):
    x0, y0, x1, y1 = box
    s = a[y0:y1, x0:x1].reshape(-1, 3)
    print(name, 'median', np.median(s, 0).astype(int), 'mean', s.mean(0).round(1), 'min', s.min(0), 'max', s.max(0))

# paper: dark areas clear of art (left of opening, above watermark, right of emblem...)
stats('paper left mid (60..140, 400..700)', (60, 400, 140, 700))
stats('paper centre top (380..480, 250..330)', (380, 250, 480, 330))
stats('paper lower left (80..200, 950..1100)', (80, 950, 200, 1100))
stats('paper mid right (650..700, 600..800) - watermark zone', (650, 600, 700, 800))
# photo opening panel
stats('opening panel (650..800, 120..280)', (650, 120, 800, 280))
# bright gold border lines: scan row y=44 area and left vertical x~40
stats('top border band (26..838, 30..60)', (26, 30, 838, 60))
stats('left border band (26..60, 100..1100)', (26, 100, 60, 1100))
# Jagannath face gold: region around (360..530, 110..290)
stats('head region (330..540, 95..300)', (330, 95, 540, 300))
# watermark: line pixels vs paper inside the wheel area
stats('watermark zone (250..600, 420..900)', (250, 420, 600, 900))

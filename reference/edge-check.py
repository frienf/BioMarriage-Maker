from PIL import Image
import numpy as np

p = np.asarray(Image.open('assets/frames/jagannath-dark.jpg').convert('RGB')).astype(np.int32)
H, W = p.shape[:2]
lum = p.mean(2)
nonwhite = lum < 245
# outer 40 px band
band = np.concatenate([nonwhite[:40].reshape(-1), nonwhite[-40:].reshape(-1), nonwhite[:, :40].reshape(-1), nonwhite[:, -40:].reshape(-1)])
print('nonwhite px in outer 40px band:', int(band.sum()))
# art bbox
rows = np.where(nonwhite.any(axis=1))[0]
cols = np.where(nonwhite.any(axis=0))[0]
print('art bbox x', cols.min(), cols.max(), 'y', rows.min(), rows.max())
print('margins CSS px: L', cols.min() / 2, 'R', (W - 1 - cols.max()) / 2, 'T', rows.min() / 2, 'B', (H - 1 - rows.max()) / 2)

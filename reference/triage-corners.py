from PIL import Image
import numpy as np

im = Image.open('reference/jagannath-dark.jpg').convert('RGB')
a = np.asarray(im).astype(np.int32)
H, W = a.shape[:2]
lum = a.mean(2)
print('rows near bottom-left corner: max x (bright>110) on left half')
for y in range(1231, 950, -10):
    xs = np.where(lum[y, :260] > 110)[0]
    print('y', y, 'max x', int(xs.max()) if len(xs) else -1)
print()
print('rows near top-left corner:')
for y in range(0, 320, 10):
    xs = np.where(lum[y, :260] > 110)[0]
    print('y', y, 'max x', int(xs.max()) if len(xs) else -1)
print()
print('rows near bottom-right corner: min x (bright>110) on right half')
for y in range(1231, 950, -10):
    xs = np.where(lum[y, 604:] > 110)[0]
    print('y', y, 'min x', int(xs.min()) + 604 if len(xs) else -1)
print()
print('rows near top-right corner:')
for y in range(0, 320, 10):
    xs = np.where(lum[y, 604:] > 110)[0]
    print('y', y, 'min x', int(xs.min()) + 604 if len(xs) else -1)
print()
# mid-side stars: max x on left in y 500..760
for y in range(500, 760, 20):
    xs = np.where(lum[y, :260] > 110)[0]
    print('mid y', y, 'max x', int(xs.max()) if len(xs) else -1)

from PIL import Image
import numpy as np

p = np.asarray(Image.open('assets/frames/jagannath-dark.jpg').convert('RGB')).astype(np.int32)
lum = p.mean(2)
print('TL zone: leftmost x with lum>100 (shadow edge) per row:')
for y in range(280, 345, 4):
    xs = np.where(lum[y, 1000:1130] > 100)[0]
    print('y', y, 'x', xs.min() + 1000 if len(xs) else -1)
print()
print('TL zone: leftmost x with lum>120:')
for y in range(280, 345, 4):
    xs = np.where(lum[y, 1000:1130] > 120)[0]
    print('y', y, 'x', xs.min() + 1000 if len(xs) else -1)
print()
print('BL zone: leftmost x with lum>100:')
for y in range(640, 700, 2):
    xs = np.where(lum[y, 1040:1130] > 100)[0]
    print('y', y, 'x', xs.min() + 1040 if len(xs) else -1)
print()
print('BL zone: leftmost x with lum>120:')
for y in range(640, 700, 2):
    xs = np.where(lum[y, 1040:1130] > 120)[0]
    print('y', y, 'x', xs.min() + 1040 if len(xs) else -1)
print()
print('TR zone: rightmost x with lum>100:')
for y in range(280, 345, 4):
    xs = np.where(lum[y, 1260:1360] > 100)[0]
    print('y', y, 'x', xs.max() + 1260 if len(xs) else -1)
print()
print('BR zone: rightmost x with lum>100:')
for y in range(640, 700, 2):
    xs = np.where(lum[y, 1280:1360] > 100)[0]
    print('y', y, 'x', xs.max() + 1280 if len(xs) else -1)
print()
print('BR zone: rightmost x with lum>120:')
for y in range(640, 700, 2):
    xs = np.where(lum[y, 1280:1360] > 120)[0]
    print('y', y, 'x', xs.max() + 1280 if len(xs) else -1)

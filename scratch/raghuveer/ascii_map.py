"""ASCII density map of the prepared frame (strong ink) to read the layout."""
from PIL import Image

im = Image.open('assets/frames/raghuveer.jpg').convert('RGB')
W, H = im.size
px = im.load()

CW, CH = 62, 60
chars = ' .:-=+*#%@'

for gy in range(CH):
    row = ''
    y0, y1 = gy * H // CH, (gy + 1) * H // CH
    for gx in range(CW):
        x0, x1 = gx * W // CW, (gx + 1) * W // CW
        dark = 0
        n = 0
        for y in range(y0, y1, 3):
            for x in range(x0, x1, 3):
                c = px[x, y]
                l = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
                n += 1
                if l < 200:
                    dark += 1
                elif l < 225:
                    dark += 0.4
        row += chars[min(len(chars) - 1, int(dark / n * len(chars) * 1.8))]
    print(f'{gy * H // CH / 2:4.0f} {row}')
print('     ' + ''.join(str(int(gx * W // CW / 2) // 100 % 10) if gx % 2 == 0 else ' ' for gx in range(CW)))

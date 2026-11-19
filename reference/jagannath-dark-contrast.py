from PIL import Image
import numpy as np

p = Image.open('assets/frames/jagannath-dark.jpg').convert('RGB')
a = np.asarray(p).astype(np.int32)
# text box region in print coords: CSS x 103..691 -> 206..1382, y 296..976 -> 592..1952
sub = a[592:1953, 206:1383].copy()
lum = sub.mean(2)
mx = sub.max(2); mn = sub.min(2)
keep = ~(((lum > 80) & ((mx - mn) > 30)))
# exclude the photo slot (print x 1047..1329, y 286..680 -> sub x 841..1123, y 0..88):
# text never lands there (slotSpacer reserves it; body clears below it).
keep[0:89, 840:1124] = False
reg2 = sub[keep].reshape(-1, 3)
lum2 = reg2.mean(1)
print('after gold exclusion: n', len(reg2), 'lum p99.9', round(np.quantile(lum2, 0.999), 1), 'max', round(lum2.max(), 1))
worst = reg2[np.argmax(lum2)]
print('single brightest non-gold pixel:', tuple(worst), 'lum', round(lum2.max(), 1))

def cr(hexa, rgb):
    def f(h):
        h = h.lstrip('#')
        r, g, b = (int(h[i:i+2], 16) / 255 for i in (0, 2, 4))
        f1 = lambda v: v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4
        r, g, b = f1(r), f1(g), f1(b)
        return 0.2126 * r + 0.7152 * g + 0.0722 * b
    def lum_rgb(rgb):
        r, g, b = (v / 255 for v in rgb)
        f1 = lambda v: v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4
        r, g, b = f1(r), f1(g), f1(b)
        return 0.2126 * r + 0.7152 * g + 0.0722 * b
    la, lb = f(hexa), lum_rgb(rgb)
    hi, lo = max(la, lb), min(la, lb)
    return (hi + 0.05) / (lo + 0.05)

for name, hex_ in [('ink #F5F1E8', '#F5F1E8'), ('accent #E4CF98', '#E4CF98'), ('rule #C2A25A', '#C2A25A')]:
    print(name, 'vs worst background:', round(cr(hex_, tuple(worst)), 2))
print('ink vs paper #292E2F: 12.21 | accent vs paper: 8.96 (from triage)')

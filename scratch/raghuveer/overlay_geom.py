"""Geometry overlay for the raghuveer frame on the 794 x 1123 sheet.

Draws the text box, the photo slot, the moulding reach and the 20px print-safe
edge band on the prepared frame, and writes a 50% blend against the reference.
"""
from PIL import Image, ImageDraw

SHEET = (794, 1123)
TEXT = dict(top=296, right=75, bottom=186, left=72)
SLOT = dict(x=567, y=136, w=121.5, h=167.5)
MOULDING = 46

frame = Image.open('assets/frames/raghuveer.jpg').convert('RGB').resize(SHEET, Image.LANCZOS)
d = ImageDraw.Draw(frame)

# 20 CSS px edge band
d.rectangle([20, 20, SHEET[0] - 21, SHEET[1] - 21], outline=(0, 120, 255), width=1)

# text box
box = [TEXT['left'], TEXT['top'], SHEET[0] - TEXT['right'], SHEET[1] - TEXT['bottom']]
d.rectangle(box, outline=(255, 0, 0), width=2)

# slot + oval moulding reach
s = SLOT
d.ellipse([s['x'], s['y'], s['x'] + s['w'], s['y'] + s['h']], outline=(0, 160, 0), width=2)
m = MOULDING
d.ellipse([s['x'] - m, s['y'] - m, s['x'] + s['w'] + m, s['y'] + s['h'] + m], outline=(255, 140, 0), width=1)

frame.save('scratch/raghuveer/overlay_geometry.png')

# 50% blend with the supplied reference, both at sheet size
ref = Image.open('reference/raghuveer.jpg').convert('RGB').resize(SHEET, Image.LANCZOS)
Image.blend(frame, ref, 0.5).save('scratch/raghuveer/overlay_reference_50pct.png')
print('wrote overlay_geometry.png and overlay_reference_50pct.png', box)

from PIL import Image, ImageDraw
ref_src = Image.open('reference/shankha-mandala.jpg').convert('RGB')
# Phase 2 transform on 1588x2246 print canvas: scale 1506/896, centred at (41,115)
art = ref_src.resize((1506, 2017), Image.LANCZOS)
canvas = Image.new('RGB', (1588, 2246), (255, 255, 255))
canvas.paste(art, (41, 115))
ref_sheet = canvas.resize((794, 1123), Image.LANCZOS)
rendered = Image.open('reference/shankha-sample-en-photo.jpg').convert('RGB').resize((794, 1123), Image.LANCZOS)
# 50% overlay: reference left, rendered right composite view + blended centre strip
blend = Image.blend(ref_sheet, rendered, 0.5)
combo = Image.new('RGB', (794 * 3 + 16, 1123), (255, 255, 255))
combo.paste(ref_sheet, (0, 0))
combo.paste(rendered, (794 + 8, 0))
combo.paste(blend, (794 * 2 + 16, 0))
combo.save('reference/shankha-overlay-50pct.jpg', quality=92)
# Slot registration strip at 4x: rendered opening over reference opening
# CSS slot 333.5,167,128x128 -> print 667,334,256x256
r = ref_sheet.crop((300, 130, 500, 330)).resize((800, 800), Image.NEAREST)
photo = rendered.crop((300, 130, 500, 330)).resize((800, 800), Image.NEAREST)
both = Image.new('RGB', (1616, 800), (255, 255, 255))
both.paste(r, (0, 0)); both.paste(photo, (816, 0))
both.save('reference/shankha-slot-compare-4x.jpg', quality=92)
# 200px gallery card
card = Image.open('public/frames/shankha-mandala.jpg').convert('RGB')
w = 200; h = int(card.height * w / card.width)
card.resize((w, h), Image.LANCZOS).save('reference/shankha-card-200.jpg', quality=92)
print('saved overlay, slot compare, card', card.size, w, h)

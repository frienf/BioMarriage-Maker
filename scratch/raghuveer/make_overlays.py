from PIL import Image, ImageFilter, ImageChops
import json, os, math

src_path = r"C:\Users\Admin\Desktop\Biodata Maker\reference\raghuveer.jpg"
out = r"C:\Users\Admin\Desktop\Biodata Maker\scratch\raghuveer"
im = Image.open(src_path).convert('RGB')
W,H = im.size

# from triage: page rect after detection
minx,miny,maxx1,maxy1 = 41,55,833,1196
inset=2
left=minx+inset; top=miny+inset; right=maxx1-inset; bottom=maxy1-inset
page = im.crop((left,top,right,bottom)) # 788x1137
pw,ph = page.size

# R2: ratio fix by extending L/R plain margin by reflecting rows of plain margin
# need extra width total 15.98px -> 16px, 8 each side
extra_w_total = 16
el = extra_w_total//2
er = extra_w_total - el
# reflect left margin: take columns 0..el-1 and mirror
def reflect_extend_lr(img, add_l, add_r):
    w,h = img.size
    new_w = w + add_l + add_r
    canvas = Image.new('RGB',(new_w,h),(255,255,255))
    canvas.paste(img,(add_l,0))
    # left extension: mirror columns from img
    if add_l>0:
        # take strip from left edge of img
        strip = img.crop((0,0,add_l,h)).transpose(Image.Transpose.FLIP_LEFT_RIGHT)
        canvas.paste(strip,(0,0))
    if add_r>0:
        strip = img.crop((w-add_r,0,w,h)).transpose(Image.Transpose.FLIP_LEFT_RIGHT)
        canvas.paste(strip,(add_l+w,0))
    return canvas

page_ratio_fixed = reflect_extend_lr(page, el, er) # 804x1137

# border margin issue: top was ~19 src px, need >=20 CSS after final fit. 
# add equal padding on all sides with reflected plain margin, then we'll fit uniformly onto 1588x2246 white.
# choose d=3 src px on all sides -> becomes 810x1143
pad = 3
def reflect_extend_all(img, d):
    w,h = img.size
    # first extend left/right
    tmp = reflect_extend_lr(img,d,d)
    tw,th = tmp.size
    canvas = Image.new('RGB',(tw, th + 2*d),(255,255,255))
    canvas.paste(tmp,(0,d))
    # top: mirror top rows
    top_strip = tmp.crop((0,0,tw,d)).transpose(Image.Transpose.FLIP_TOP_BOTTOM)
    canvas.paste(top_strip,(0,0))
    bot_strip = tmp.crop((0,th-d,tw,th)).transpose(Image.Transpose.FLIP_TOP_BOTTOM)
    canvas.paste(bot_strip,(0,d+th))
    return canvas

page_padded = reflect_extend_all(page_ratio_fixed, pad) # 810x1143

# fit uniformly onto 1588x2246 (A4) canvas with white background
PW,PH_CANVAS = 1588,2246
cw,ch = page_padded.size
scale = min(PW/cw, PH_CANVAS/ch)
nw,nh = int(round(cw*scale)), int(round(ch*scale))
resized = page_padded.resize((nw,nh), Image.Resampling.LANCZOS)
# light unsharp mask
resized = resized.filter(ImageFilter.UnsharpMask(radius=1, percent=60, threshold=2))
canvas = Image.new('RGB',(PW,PH_CANVAS),(255,255,255))
ox = (PW-nw)//2; oy = (PH_CANVAS-nh)//2
canvas.paste(resized,(ox,oy))
canvas.save(os.path.join(out,'raghuveer_art_as_supplied_print_candidate.jpg'), quality=92)

# compute reported margins in CSS px on 794x1123 sheet
# border distances in original page src px: top 19, bottom 30, left 27, right 33 (from page edge after inset)
# after adding el=8 left, er=8 right, pad=3 all sides: distances become top 19+3, bottom 30+3, left 27+8+3, right 33+8+3
bd_src = {'top':19+pad,'bottom':30+pad,'left':27+el+pad,'right':33+er+pad}
# in print canvas, art placed at ox,oy scaled by 'scale'
css_factor = 794.0/PW # 0.5
bd_css = {k: (v*scale + (oy if k=='top' else ox if k=='left' else (PH_CANVAS-oy-nh) if k=='bottom' else (PW-ox-nw))) * css_factor for k,v in bd_src.items()}
# but left/right extra from centering: total left margin in print px = ox + bd_src['left']*scale
bd_css2 = {
  'top_css': (oy + bd_src['top']*scale)/2.0,
  'bottom_css': ((PH_CANVAS - oy - nh) + bd_src['bottom']*scale)/2.0,
  'left_css': (ox + bd_src['left']*scale)/2.0,
  'right_css': ((PW - ox - nw) + bd_src['right']*scale)/2.0,
}

# create "lettering removed" candidate: try to remove central faint lettering in watermark
# R7/R8: centre approx source 380-490,570-645. Map to padded canvas coordinates then to print canvas.
def src_to_padded_xy(x,y):
    # source in original full image -> page coords after inset
    px_ = x - left
    py_ = y - top
    # after ratio fix (added el left)
    px_ += el
    # after pad all sides
    px_ += pad
    py_ += pad
    return px_,py_

# define removal region in source coords a bit padded
rx1,ry1 = src_to_padded_xy(375,565)
rx2,ry2 = src_to_padded_xy(495,650)
# work on a copy of resized art before pasting? easier to edit page_padded at high res then composite
page_padded_removed = page_padded.copy()
region = page_padded_removed.crop((rx1,ry1,rx2,ry2))
# attempt repair: sample surrounding ring and fill with median-ish blend + slight blur by cloning nearby yantra pattern vertically/horizontally
# simple approach: take patches above and below within yantra area and blend
above = page_padded_removed.crop((rx1, max(ry1-(ry2-ry1),0), rx2, ry1))
below = page_padded_removed.crop((rx1, ry2, rx2, min(ry2+(ry2-ry1), page_padded_removed.size[1])))
# create a soft fill using resized blend of above/below
import PIL.Image as I
fill = I.new('RGB',(rx2-rx1, ry2-ry1))
# blend by averaging pixels from mirrored strips
for yy in range(ry2-ry1):
    for xx in range(rx2-rx1):
        # pick from above or below proportional
        t = yy/(ry2-ry1)
        ay = min(int((1-t)*(above.size[1]-1)), above.size[1]-1) if above.size[1]>0 else 0
        by = min(int(t*(below.size[1]-1)), below.size[1]-1) if below.size[1]>0 else 0
        ca = above.getpixel((min(xx,above.size[0]-1), ay)) if above.size[0]>0 else (246,239,220)
        cb = below.getpixel((min(xx,below.size[0]-1), by)) if below.size[0]>0 else (246,239,220)
        # bias toward local paper/yantra tone
        c = tuple(int(ca[i]*(1-t)*0.5 + cb[i]*t*0.5 + 246*0.25 + 239*0.25 + 220*0.0) for i in range(3)) if False else tuple(int(ca[i]*(1-t)+cb[i]*t) for i in range(3))
        fill.putpixel((xx,yy), c)
fill = fill.filter(ImageFilter.GaussianBlur(radius=1.2))
# feather edges
mask = I.new('L',(rx2-rx1, ry2-ry1),0)
md = ImageDraw.Draw(mask) if 'ImageDraw' in dir() else None
# manual feather mask
for yy in range(ry2-ry1):
    for xx in range(rx2-rx1):
        dx = min(xx, rx2-rx1-1-xx)/( (rx2-rx1)*0.18 )
        dy = min(yy, ry2-ry1-1-yy)/( (ry2-ry1)*0.18 )
        a = max(0.0, min(1.0, min(dx,dy)))
        mask.putpixel((xx,yy), int(a*255))
page_padded_removed.paste(fill,(rx1,ry1),mask)

resized2 = page_padded_removed.resize((nw,nh), Image.Resampling.LANCZOS)
resized2 = resized2.filter(ImageFilter.UnsharpMask(radius=1, percent=60, threshold=2))
canvas2 = Image.new('RGB',(PW,PH_CANVAS),(255,255,255))
canvas2.paste(resized2,(ox,oy))
canvas2.save(os.path.join(out,'raghuveer_art_lettering_removed_print_candidate.jpg'), quality=92)

# preview copies
for name in ['raghuveer_art_as_supplied_print_candidate.jpg','raghuveer_art_lettering_removed_print_candidate.jpg']:
    imc = Image.open(os.path.join(out,name))
    prev = imc.resize((600, int(600*PH_CANVAS/PW)), Image.Resampling.LANCZOS)
    prev.save(os.path.join(out,name.replace('_print_candidate.jpg','_preview.jpg')), quality=82)

# overlays at 794x1123 over reference (scaled reference page area to 794x1123?)
# "lay it over the reference at 50% opacity (with the same transform as Phase 2)" - Phase 6 context
# create a reference canvas approximating A4 by taking our prepared art transform logic? easier: scale original page crop to 794x1123 for comparison base
ref_base = page.resize((794,1123), Image.Resampling.LANCZOS)
for name,label in [('raghuveer_art_as_supplied_print_candidate.jpg','supplied'),('raghuveer_art_lettering_removed_print_candidate.jpg','removed')]:
    art = Image.open(os.path.join(out,name)).resize((794,1123), Image.Resampling.LANCZOS)
    overlay = Image.blend(ref_base, art, 0.5)
    overlay.save(os.path.join(out,f'overlay_{label}_50pct.jpg'), quality=90)

# save watermark center crops from both candidates for comparison
for name,label in [('raghuveer_art_as_supplied_print_candidate.jpg','supplied'),('raghuveer_art_lettering_removed_print_candidate.jpg','removed')]:
    art = Image.open(os.path.join(out,name)).resize((794,1123), Image.Resampling.LANCZOS)
    # approx watermark center in 794x1123 based on source mapping
    cx1,cy1 = src_to_padded_xy(375,565); cx2,cy2 = src_to_padded_xy(495,650)
    # map to print then to 794
    bx1 = int((ox + cx1*scale)/2); by1 = int((oy + cy1*scale)/2)
    bx2 = int((ox + cx2*scale)/2); by2 = int((oy + cy2*scale)/2)
    crop = art.crop((bx1,by1,bx2,by2)).resize(((bx2-bx1)*4,(by2-by1)*4), Image.Resampling.NEAREST)
    crop.save(os.path.join(out,f'watermark_center_{label}_400.png'))

info = {
  'page_after_inset':[pw,ph],
  'ratio_fixed_canvas':[page_ratio_fixed.size[0], page_ratio_fixed.size[1]],
  'padded_canvas':[cw,ch],
  'print_canvas':[PW,PH_CANVAS],
  'fit_scale':scale,
  'placed_size':[nw,nh],
  'offset':[ox,oy],
  'border_dist_src_est': bd_src,
  'border_dist_css_est': bd_css2,
}
with open(os.path.join(out,'r2_overlay_info.json'),'w') as f:
    json.dump(info,f,indent=2)
print(json.dumps(info,indent=2))

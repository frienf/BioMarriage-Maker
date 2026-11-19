from PIL import Image, ImageDraw, ImageFilter, ImageStat
import json, os, math

src = r"C:\Users\Admin\Desktop\Biodata Maker\reference\raghuveer.jpg"
out = r"C:\Users\Admin\Desktop\Biodata Maker\scratch\raghuveer"
os.makedirs(out, exist_ok=True)
im = Image.open(src).convert('RGB')
W,H = im.size
px = im.load()

# detect page bounds: backdrop is warm light-grey near #EEEBE4; find bounding box of pixels not close to backdrop
# sample corners for backdrop
bg_samples = [px[5,5], px[W-6,5], px[5,H-6], px[W-6,H-6]]
bg = tuple(int(sum(s[i] for s in bg_samples)/4) for i in range(3))

def is_bg(c, tol=18):
    return max(abs(c[i]-bg[i]) for i in range(3)) <= tol

# scan for content bounds
minx,miny,maxx,maxy = W,H,0,0
for y in range(H):
    for x in range(W):
        if not is_bg(px[x,y], 22):
            if x<minx:minx=x
            if y<miny:miny=y
            if x>maxx:maxx=x
            if y>maxy:maxy=y

page_w = maxx-minx+1
page_h = maxy-miny+1
ratio = page_w/page_h
a4 = 1/math.sqrt(2) # 0.707106...
pct_off = (ratio/a4 - 1)*100

# edge crops at 400% (save 100x100 regions scaled up) from detected page
def save_edge(name, box, scale=4):
    crop = im.crop(box)
    crop = crop.resize((crop.size[0]*scale, crop.size[1]*scale), Image.Resampling.NEAREST)
    crop.save(os.path.join(out,name))

# 1-2px inside page edge
inset=2
pb = (minx+inset, miny+inset, maxx+1-inset, maxy+1-inset)
save_edge('edge_top_400.png', (minx, miny, minx+120, miny+120))
save_edge('edge_bottom_400.png', (maxx-120, maxy-120, maxx+1, maxy+1))
save_edge('edge_left_400.png', (minx, miny+400, minx+120, miny+520))
save_edge('edge_right_400.png', (maxx-120, miny+400, maxx+1, miny+520))
save_edge('sparkle_check_br.png', (maxx-80, maxy-80, maxx+1, maxy+1))

# crop page for analysis
page = im.crop(pb)
pw,ph = page.size

# sample paper median in text zone approximation (centre-ish area avoiding obvious art) - rough: x 120-700,y 450-950 in source coords mapped
# map to page coords
def src_to_page(x,y):
    return (x-pb[0], y-pb[1])

# approximate text zone per brief R4/R16 ballpark adjusted: central area
tz = (int(pw*0.18), int(ph*0.38), int(pw*0.82), int(ph*0.82))
text_zone = page.crop(tz)
stat = ImageStat.Stat(text_zone)
median_approx = tuple(int(v) for v in stat.median)

# save full page crop and some detail crops for report evidence
page.save(os.path.join(out,'page_cropped.png'))
# watermark centre region per R7/R8 approx source 380-490,570-645
wx1,wy1 = src_to_page(380,570); wx2,wy2 = src_to_page(490,645)
wm_center = im.crop((pb[0]+wx1,pb[1]+wy1,pb[0]+wx2,pb[1]+wy2))
wm_center.resize((wm_center.size[0]*4, wm_center.size[1]*4), Image.Resampling.NEAREST).save(os.path.join(out,'watermark_center_400.png'))
# emblem region
ex1,ey1 = src_to_page(305,130); ex2,ey2 = src_to_page(560,345)
im.crop((pb[0]+ex1,pb[1]+ey1,pb[0]+ex2,pb[1]+ey2)).resize(((ex2-ex1)*2,(ey2-ey1)*2), Image.Resampling.LANCZOS).save(os.path.join(out,'emblem_200.png'))
# photo opening white oval region approx
ox1,oy1 = src_to_page(607,190); ox2,oy2 = src_to_page(735,365)
im.crop((pb[0]+ox1,pb[1]+oy1,pb[0]+ox2,pb[1]+oy2)).resize(((ox2-ox1)*2,(oy2-oy1)*2), Image.Resampling.NEAREST).save(os.path.join(out,'photo_opening_200.png'))
# bottom-right corner area for sparkle check on backdrop/outside
im.crop((maxx-120,maxy-120,maxx+1,maxy+1)).resize((480,480), Image.Resampling.NEAREST).save(os.path.join(out,'br_outside_400.png'))

# R2 analysis: distances from crimson border to sheet edge on page crop
# rough: find first strongly reddish pixels inward from each edge in middle bands
def is_crimsonish(c):
    r,g,b=c; return r>120 and g<90 and b<90 and r>g*1.8 and r>b*1.5

def border_dist_top():
    x = pw//2
    for y in range(ph//3):
        if is_crimsonish(px[pb[0]+x, pb[1]+y]): return y
    return None

def border_dist_bottom():
    x = pw//2
    for y in range(ph-1, ph*2//3, -1):
        if is_crimsonish(px[pb[0]+x, pb[1]+y]): return ph-1-y
    return None

def border_dist_left():
    y = ph//2
    for x in range(pw//3):
        if is_crimsonish(px[pb[0]+x, pb[1]+y]): return x
    return None

def border_dist_right():
    y = ph//2
    for x in range(pw-1, pw*2//3, -1):
        if is_crimsonish(px[pb[0]+x, pb[1]+y]): return pw-1-x
    return None

bd = {'top':border_dist_top(),'bottom':border_dist_bottom(),'left':border_dist_left(),'right':border_dist_right()}

# convert src px distances to approximate CSS px at 794 wide: scale factor if page maps to 794
scale_css = 794.0 / pw

# R2 fix calculation
target_ratio = a4
# "crop 1-2 px inside page edge..." done as inset=2 -> pw,ph
# if ratio < target_ratio need more width; if > need more height (but R2 says extend L/R plain paper margin)
# ratio = w/h. 0.7013 vs 0.7071 means slightly too narrow -> need to increase width
needed_w = target_ratio * ph
extra_w = needed_w - pw
# split evenly
extra_each = extra_w/2.0

report = {
  'source_size':[W,H],
  'detected_backdrop_rgb': bg,
  'page_rect_src':[minx,miny,maxx+1,maxy+1],
  'page_size_after_inset':[pw,ph],
  'page_ratio': ratio,
  'a4_ratio': target_ratio,
  'percent_off_a4': pct_off,
  'dpi_at_a4_width': (pw/8.27), # 210mm = 8.2677in
  'border_dist_src_px': bd,
  'border_dist_css_px_est': {k:(v*scale_css if v is not None else None) for k,v in bd.items()},
  'r2_extra_width_src_px_total': extra_w,
  'r2_extra_each_side_src_px': extra_each,
  'text_zone_median_rgb_approx': median_approx,
  'upscale_to_1588_factor': 1588.0/pw
}
with open(os.path.join(out,'triage_metrics.json'),'w') as f:
    json.dump(report,f,indent=2)
print(json.dumps(report,indent=2))

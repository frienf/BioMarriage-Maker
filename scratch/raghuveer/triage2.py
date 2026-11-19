from PIL import Image
import json

src = r"C:\Users\Admin\Desktop\Biodata Maker\reference\raghuveer.jpg"
im = Image.open(src).convert('RGB')
px = im.load()
# work in full image coords; page inset ref from earlier: left=43,top=57
left,top,right,bottom = 43,57,831,1194
page = im.crop((left,top,right,bottom))
W,H = page.size
pp = page.load()

def is_gold(c):
    r,g,b=c
    return r>150 and g>110 and b<120 and r>g and g>b

def is_dark_gold(c):
    r,g,b=c
    return r>120 and g>90 and b<110

# emblem bounds approx: scan region
def bounds_in_region(x1,y1,x2,y2,pred):
    minx=miny=10**9; maxx=maxy=-1; count=0
    for y in range(max(0,y1),min(H,y2)):
        for x in range(max(0,x1),min(W,x2)):
            if pred(pp[x,y]):
                count+=1
                if x<minx:minx=x
                if y<miny:miny=y
                if x>maxx:maxx=x
                if y>maxy:maxy=y
    if count==0: return None
    return [minx,miny,maxx+1,maxy+1,count]

# photo white opening (very bright near white inside frame area)
def is_whiteish(c):
    r,g,b=c
    return r>245 and g>242 and b>235

emblem = bounds_in_region(250,70,520,300, lambda c: is_gold(c) or (c[0]>170 and c[1]>140 and c[2]<110))
opening = bounds_in_region(560,130,700,320, is_whiteish)
# bottom-left corner sunburst intrusion into field: look for gold pixels in lower-left interior
bl_sun = bounds_in_region(20,900,180,1080, lambda c: is_gold(c) or is_dark_gold(c))
br_sun = bounds_in_region(620,900,760,1080, lambda c: is_gold(c) or is_dark_gold(c))
# left cartouche intrusion (crimson/gold projecting inward around mid)
left_cart = bounds_in_region(20,450,80,700, lambda c: c[0]>120 and c[1]<80 and c[2]<80)
right_cart = bounds_in_region(720,450,770,700, lambda c: c[0]>120 and c[1]<80 and c[2]<80)

# sparkle check: look for 4-point bright/cyan-ish logo near BR on page crop (should be outside/cropped by R2 inset logic?)
# check bottom-right 80x80 of full image vs page
br_full = im.crop((W-90,H-90,W,H))
# simple bright spot detection
def bright_count(img, thresh=230):
    c=0
    for y in range(img.size[1]):
        for x in range(img.size[0]):
            r,g,b=img.getpixel((x,y))
            if r>thresh and g>thresh and b>thresh: c+=1
    return c

res = {
  'page_size_crop':[W,H],
  'emblem_gold_bounds_px': emblem,
  'photo_white_opening_bounds_px': opening,
  'bottom_left_sunburst_bounds_px': bl_sun,
  'bottom_right_sunburst_bounds_px': br_sun,
  'left_cartouche_crimson_bounds_px': left_cart,
  'right_cartouche_crimson_bounds_px': right_cart,
  'br_outside_bright_pixels': bright_count(br_full, 235),
}
print(json.dumps(res, indent=2))

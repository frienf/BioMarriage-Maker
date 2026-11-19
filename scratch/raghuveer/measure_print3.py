"""Precise slot / border / ornament measurement on the prepared print copy."""
from PIL import Image

im = Image.open('assets/frames/raghuveer.jpg').convert('RGB')
W, H = im.size
px = im.load()


def lum(c):
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]


def cream(c):
    r, g, b = c
    return r >= 228 and g >= 218 and b >= 188 and r - b >= 10


def bright(c):
    return all(v >= 236 for v in c) and max(c) - min(c) <= 12


# --- photo opening ----------------------------------------------------------
seed = (1250, 420)
assert bright(px[seed]), px[seed]
seen = {seed}
stack = [seed]
minx = maxx = seed[0]
miny = maxy = seed[1]
while stack:
    x, y = stack.pop()
    minx, maxx = min(minx, x), max(maxx, x)
    miny, maxy = min(miny, y), max(maxy, y)
    for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
        if 0 <= nx < W and 0 <= ny < H and (nx, ny) not in seen and bright(px[nx, ny]):
            seen.add((nx, ny))
            stack.append((nx, ny))
print(f'opening print {minx},{miny} {maxx-minx+1}x{maxy-miny+1}')
print(f'opening CSS   x {minx/2:.1f} y {miny/2:.1f} w {(maxx-minx+1)/2:.1f} h {(maxy-miny+1)/2:.1f}')

# rim: horizontal runs outward from the opening at its vertical centre
cy = (miny + maxy) // 2
for side, edge, step in (('left', minx, -1), ('right', maxx, 1)):
    out = []
    x = edge
    for _ in range(70):
        out.append(px[x, cy])
        x += step
    # print where it stops being bright and where cream starts again
    stop = next(i for i, c in enumerate(out) if not bright(c))
    back = next((i for i, c in enumerate(out) if i > stop and cream(c)), None)
    print(f'{side} rim: bright ends +{stop}px ({(stop)/2:.1f} CSS); cream resumes +{back} '
          f'({(back - stop)/2:.1f} CSS band)')

# --- innermost cream edge each row over the text zone -----------------------
rows = []
for y in range(600, 2150):
    # left: first cream run of >= 30 px
    left_in = None
    run = 0
    for x in range(0, 700):
        if cream(px[x, y]):
            run += 1
            if run == 30:
                left_in = x - 29
                break
        else:
            run = 0
    right_in = None
    run = 0
    for x in range(W - 1, W - 700, -1):
        if cream(px[x, y]):
            run += 1
            if run == 30:
                right_in = x + 29
                break
        else:
            run = 0
    if left_in is not None and right_in is not None:
        rows.append((y, left_in, right_in))
worst_left = max(rows, key=lambda r: r[1])
worst_right = min(rows, key=lambda r: r[2])
print(f'text-zone cream edges  max left {worst_left} -> {worst_left[1]/2:.1f} CSS; '
      f'min right {worst_right} -> {(W-1-worst_right[2])/2:.1f} CSS inset')
for y in (600, 780, 1000, 1123, 1268, 1400, 1660, 1800, 2000, 2140):
    r = next((v for v in rows if v[0] == y), None)
    if r:
        print(f'  y {y} (CSS {y/2:.0f}): cream {r[1]}-{r[2]} -> insets {r[1]/2:.1f} / {(W-1-r[2])/2:.1f}')

# --- lowest strong ornament above the text zone -----------------------------
def strong(c):
    return (not cream(c)) and lum(c) < 205


top_bottom = 0
for y in range(0, 900):
    for x in range(60, W - 60, 2):
        if strong(px[x, y]):
            top_bottom = max(top_bottom, y)
            break
print(f'strong ornament lowest print y {top_bottom} (CSS {top_bottom/2:.1f})')

# --- highest strong ornament in the bottom band -----------------------------
bot_top = H
for y in range(H - 1, 1500, -1):
    hit = False
    for x in range(90, W - 90, 2):
        if strong(px[x, y]):
            hit = True
            break
    if hit:
        bot_top = y
        break
print(f'bottom ornament highest print y {bot_top} (CSS {bot_top/2:.1f}) '
      f'-> bottom inset {(H-1-bot_top)/2:.1f} CSS')

# --- colours ---------------------------------------------------------------
def avg(x0, y0, w, h):
    acc = [0, 0, 0]
    for y in range(y0, y0 + h):
        for x in range(x0, x0 + w):
            c = px[x, y]
            for i in range(3):
                acc[i] += c[i]
    return tuple(round(v / (w * h)) for v in acc)


print('paper avg', avg(600, 1500, 80, 80))
print('border crimson avg', avg(140, 1120, 6, 20))
print('gold rule avg', avg(111, 1118, 2, 10))
print('ink-ish darkest in text zone', min(
    (px[x, y] for y in range(700, 2100, 7) for x in range(200, 1400, 7)), key=lum))

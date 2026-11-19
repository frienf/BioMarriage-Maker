"""Measure the prepared raghuveer print copy (1588x2246; 2 print px = 1 CSS px)."""
from PIL import Image

im = Image.open('assets/frames/raghuveer.jpg').convert('RGB')
W, H = im.size
px = im.load()


def near_white(c, t=238):
    return all(v >= t for v in c)


def cream(c):
    # warm paper field: bright, and red channel highest
    return c[0] >= 232 and c[1] >= 222 and c[2] >= 195 and c[0] >= c[2] + 8


def first_not(pred, seq):
    for i in seq:
        if not pred(i):
            return i
    return None


# --- outer white margin: walk in from each edge on the centre lines -----------
xs, ys = W // 2, H // 2
left = first_not(lambda x: near_white(px[x, ys]), range(W))
right = W - 1 - first_not(lambda x: near_white(px[W - 1 - x, ys]), range(W))
top = first_not(lambda y: near_white(px[xs, y]), range(H))
bot = H - 1 - first_not(lambda y: near_white(px[xs, H - 1 - y]), range(H))
print(f'sheet {W}x{H}')
print(f'drawn border first pixel  left {left}  right {right}  top {top}  bottom {bot}')
print(f'margins CSS                left {left/2:.2f}  right {(W-1-right)/2:.2f}  top {top/2:.2f}  bottom {(H-1-bot)/2:.2f}')

# --- inner cream field on the mid lines -------------------------------------
def inward(seq, pred):
    last = None
    for i in seq:
        if pred(i):
            last = i
        elif last is not None:
            return last
    return last

# left/right of cream at mid height, top/bottom at a column clear of emblem+oval
ic_left = inward(range(W), lambda x: cream(px[x, ys]))
ic_right = inward(range(W - 1, -1, -1), lambda x: cream(px[x, ys]))
col = 150
ic_top = inward(range(H), lambda y: cream(px[col, y]))
ic_bot = inward(range(H - 1, -1, -1), lambda y: cream(px[col, y]))
print(f'cream field inner edge     left {ic_left}  right {ic_right}  top {ic_top}  bottom {ic_bot}')
print(f'as CSS insets              left {ic_left/2:.1f}  right {(W-1-ic_right)/2:.1f}  top {ic_top/2:.1f}  bottom {(H-1-ic_bot)/2:.1f}')

# --- white photo opening: flood fill from its centre -------------------------
seed = (1170, 320)
assert near_white(px[seed], 230), px[seed]
seen = set([seed])
stack = [seed]
minx, maxx, miny, maxy = seed[0], seed[0], seed[1], seed[1]
while stack:
    x, y = stack.pop()
    minx, maxx = min(minx, x), max(maxx, x)
    miny, maxy = min(miny, y), max(maxy, y)
    for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
        if 0 <= nx < W and 0 <= ny < H and (nx, ny) not in seen and near_white(px[nx, ny], 230):
            seen.add((nx, ny))
            stack.append((nx, ny))
print(f'opening bbox print x {minx}-{maxx} y {miny}-{maxy}  ({maxx-minx+1}x{maxy-miny+1})')
print(f'opening CSS x {minx/2:.1f} y {miny/2:.1f} w {(maxx-minx+1)/2:.1f} h {(maxy-miny+1)/2:.1f}')
print(f'opening centre print ({(minx+maxx)//2},{(miny+maxy)//2})')

# --- gold rim thickness: horizontal run from the opening to cream ------------
cx, cy = (minx + maxx) // 2, (miny + maxy) // 2
run = []
for dx in range(0, 80):
    c = px[maxx + dx, cy]
    run.append(c)
print('right of opening:', [(maxx + i, c) for i, c in enumerate(run[:40])])

# --- colours ----------------------------------------------------------------
for name, (x, y) in {
    'paper-mid': (794, 1500),
    'paper-low': (500, 2000),
    'border-left': (left + 6, ys),
    'rule-inner-left': (ic_left - 3, ys),
}.items():
    print(name, px[x, y])

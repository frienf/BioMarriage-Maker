import sharp from 'sharp';

const src = 'reference/durga-simha.jpg';
const { data, info } = await sharp(src).raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, C = info.channels;
const px = (x, y) => { const i = (y * W + x) * C; return [data[i], data[i + 1], data[i + 2]]; };
const isCream = (x, y) => { const [r, g, b] = px(x, y); return r > 222 && g > 212 && b > 178; };

const seen = new Uint8Array(W * H);
const q = [250 * W + 680]; seen[q[0]] = 1;
while (q.length) {
  const i = q.pop(); const x = i % W, y = (i / W) | 0;
  for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
    if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const j = ny * W + nx;
    if (!seen[j] && isCream(nx, ny)) { seen[j] = 1; q.push(j); }
  }
}
const leftEdge = (y) => { for (let x = 560; x < 700; x++) if (seen[y * W + x]) return x - 0.5; return -1; };
const rightEdge = (y) => { for (let x = 800; x > 560; x--) if (seen[y * W + x]) return x + 0.5; return -1; };

const SPRING = 205, APEX = 120, BOT = 333;
const pts = [[606.5, BOT + 0.5], [606.5, SPRING + 0.5]];
for (let y = SPRING; y >= APEX; y--) pts.push([leftEdge(y), y + 0.5]);
for (let y = APEX; y <= SPRING; y++) pts.push([rightEdge(y), y + 0.5]);
pts.push([754.5, SPRING + 0.5], [754.5, BOT + 0.5]);

function rdp(points, eps) {
  if (points.length < 3) return points;
  const keep = new Uint8Array(points.length); keep[0] = keep[points.length - 1] = 1;
  const stack = [[0, points.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    let maxD = 0, idx = -1;
    const [x1, y1] = points[a], [x2, y2] = points[b];
    const dx = x2 - x1, dy = y2 - y1; const len = Math.hypot(dx, dy) || 1;
    for (let i = a + 1; i < b; i++) {
      const d = Math.abs(dy * points[i][0] - dx * points[i][1] + x2 * y1 - y2 * x1) / len;
      if (d > maxD) { maxD = d; idx = i; }
    }
    if (maxD > eps) { keep[idx] = 1; stack.push([a, idx], [idx, b]); }
  }
  return points.filter((_, i) => keep[i]);
}
const simp = rdp(pts, 0.8);
console.log('points', simp.length);
console.log(simp.map(p => p.map(v => v.toFixed(1)).join(',')).join(' '));

const s = 1508 / 864, offX = 40, offY = 48;
const css = (x, y) => [((x * s + offX) / 2), ((y * s + offY) / 2)];
const cssPts = simp.map(([x, y]) => css(x, y));
const minX = Math.min(...cssPts.map(p => p[0])), minY = Math.min(...cssPts.map(p => p[1]));
const maxX = Math.max(...cssPts.map(p => p[0])), maxY = Math.max(...cssPts.map(p => p[1]));
console.log('slot CSS bbox', { x: +minX.toFixed(2), y: +minY.toFixed(2), w: +(maxX - minX).toFixed(2), h: +(maxY - minY).toFixed(2) });
const path = cssPts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${(x - minX).toFixed(1)} ${(y - minY).toFixed(1)}`).join(' ') + ' Z';
console.log('PATH:', path);

// watermark bbox: faint warm-grey lines, exclude gold and border
let a = 1e9, b = -1, c = 1e9, d = -1, n = 0;
for (let y = 840; y < 1165; y++) for (let x = 480; x < 772; x++) {
  const [r, g, bl] = px(x, y);
  const gold = r > 120 && r > bl * 1.5 && g > bl * 1.05 && bl < 200;
  if (!gold && (r < 246 || g < 240 || bl < 212)) { n++; if (x < a) a = x; if (x > b) b = x; if (y < c) c = y; if (y > d) d = y; }
}
console.log('watermark bbox', { a, b, c, d, w: b - a + 1, h: d - c + 1, n });

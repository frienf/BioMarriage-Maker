import sharp from 'sharp';

const src = 'reference/durga-simha.jpg';
const { data, info } = await sharp(src).raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, C = info.channels;
const px = (x, y) => { const i = (y * W + x) * C; return [data[i], data[i + 1], data[i + 2]]; };
const isGold = (x, y) => { const [r, g, b] = px(x, y); return r > 120 && r > b * 1.6 && g > b * 1.1 && b < 190; };
const isCream = (x, y) => { const [r, g, b] = px(x, y); return r > 222 && g > 212 && b > 178; };
const isDark = (x, y) => { const [r, g, b] = px(x, y); return r < 200 || g < 190 || b < 160; };

function bbox(x0, y0, x1, y1, pred) {
  let minX = 1e9, maxX = -1, minY = 1e9, maxY = -1, n = 0;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    if (pred(x, y)) { n++; if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
  }
  return { minX, maxX, minY, maxY, w: maxX - minX + 1, h: maxY - minY + 1, n };
}

// --- border inner edge, four sides (first cream pixel scanning inward) ---
const leftInner = (() => { for (let x = 0; x < 300; x++) { let ok = true; for (let y = 400; y < 900; y += 7) if (!isCream(x, y)) { ok = false; break; } if (ok) return x; } return -1; })();
const rightInner = (() => { for (let x = W - 1; x > 600; x--) { let ok = true; for (let y = 400; y < 900; y += 7) if (!isCream(x, y)) { ok = false; break; } if (ok) return x; } return -1; })();
const topInner = (() => { for (let y = 0; y < 300; y++) { let ok = true; for (let x = 200; x < 560; x += 7) if (!isCream(x, y)) { ok = false; break; } if (ok) return y; } return -1; })();
const bottomInner = (() => { for (let y = H - 1; y > 900; y--) { let ok = true; for (let x = 200; x < 560; x += 7) if (!isCream(x, y)) { ok = false; break; } if (ok) return y; } return -1; })();
console.log('border inner (first cream): left', leftInner, 'right', rightInner, 'top', topInner, 'bottom', bottomInner);

// --- trishul-lotus group bbox (gold in the top-left field) ---
console.log('trishul group', bbox(250, 70, 560, 390, isGold));

// --- arch frame outer bbox (non-cream in the arch zone, excluding border x>=800) ---
console.log('arch outer', bbox(560, 60, 800, 420, (x, y) => !isCream(x, y)));

// --- opening flood fill ---
const seen = new Uint8Array(W * H);
const q = [250 * W + 680]; seen[q[0]] = 1;
let oMinX = 1e9, oMaxX = -1, oMinY = 1e9, oMaxY = -1;
while (q.length) {
  const i = q.pop(); const x = i % W, y = (i / W) | 0;
  if (x < oMinX) oMinX = x; if (x > oMaxX) oMaxX = x; if (y < oMinY) oMinY = y; if (y > oMaxY) oMaxY = y;
  for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
    if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const j = ny * W + nx;
    if (!seen[j] && isCream(nx, ny)) { seen[j] = 1; q.push(j); }
  }
}
console.log('opening cream bbox', { minX: oMinX, maxX: oMaxX, minY: oMinY, maxY: oMaxY, w: oMaxX - oMinX + 1, h: oMaxY - oMinY + 1 });

// --- sparkle: diff BR corner against flopped BL corner ---
const axis = W - 1;
const diffBox = { x0: 760, y0: 1100, x1: 864, y1: 1232 };
let sMinX = 1e9, sMaxX = -1, sMinY = 1e9, sMaxY = -1, sn = 0;
for (let y = diffBox.y0; y < diffBox.y1; y++) for (let x = diffBox.x0; x < diffBox.x1; x++) {
  const mx = axis - x;
  const a = px(x, y), b = px(mx, y);
  const d = Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);
  if (d > 45) { sn++; if (x < sMinX) sMinX = x; if (x > sMaxX) sMaxX = x; if (y < sMinY) sMinY = y; if (y > sMaxY) sMaxY = y; }
}
console.log('sparkle diff bbox', { minX: sMinX, maxX: sMaxX, minY: sMinY, maxY: sMaxY, w: sMaxX - sMinX + 1, h: sMaxY - sMinY + 1, n: sn });

// --- colours ---
const avg = (x0, y0, x1, y1) => {
  let r = 0, g = 0, b = 0, n = 0;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const [pr, pg, pb] = px(x, y); r += pr; g += pg; b += pb; n++; }
  return [Math.round(r / n), Math.round(g / n), Math.round(b / n)];
};
console.log('paper field avg (300-500,500-800)', avg(300, 500, 500, 800));
console.log('paper field avg (150-350,700-900)', avg(150, 700, 350, 900));
console.log('border maroon avg (10-50,600-700)', avg(10, 600, 50, 700));
console.log('arch gold avg (600-610,200-320)', avg(600, 200, 610, 320));

import sharp from 'sharp';

const src = 'reference/durga-simha.jpg';
const BW = 80, BH = 96;
const box = { x: 762, y: 1118, w: BW, h: BH };
const { data, info } = await sharp(src).raw().toBuffer({ resolveWithObject: true });
const W = info.width, C = info.channels;
const px = (x, y) => { const i = (y * W + x) * C; return [data[i], data[i + 1], data[i + 2]]; };
const axis = W - 1;
const d = new Float32Array(BW * BH);
for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) {
  const A = px(box.x + x, box.y + y), B = px(axis - (box.x + x), box.y + y);
  d[y * BW + x] = Math.abs(A[0] - B[0]) + Math.abs(A[1] - B[1]) + Math.abs(A[2] - B[2]);
}
const seen = new Uint8Array(BW * BH);
const comps = [];
for (let s = 0; s < BW * BH; s++) {
  if (seen[s] || d[s] <= 45) continue;
  const stack = [s]; seen[s] = 1; const pts = [];
  while (stack.length) {
    const p = stack.pop(); const x = p % BW, y = (p / BW) | 0; pts.push(p);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= BW || ny >= BH) continue;
      const q = ny * BW + nx;
      if (!seen[q] && d[q] > 45) { seen[q] = 1; stack.push(q); }
    }
  }
  let minX = 999, maxX = -1, minY = 999, maxY = -1;
  for (const p of pts) { const x = p % BW, y = (p / BW) | 0; if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
  comps.push({ n: pts.length, gx: box.x + minX, gx2: box.x + maxX, gy: box.y + minY, gy2: box.y + maxY, pts });
}
comps.sort((a, b) => b.n - a.n);
for (const c of comps.slice(0, 12)) console.log(`n=${c.n} x=${c.gx}-${c.gx2} y=${c.gy}-${c.gy2}`);

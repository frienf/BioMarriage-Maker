const sharp = require('sharp');
(async () => {
  const { data, info } = await sharp('reference/shri-chakra.jpg').raw().toBuffer({ resolveWithObject: true });
  const W = info.width, C = info.channels;
  const at = (x, y) => { const i = (y * W + x) * C; return [data[i], data[i + 1], data[i + 2]]; };
  const isStar = (x, y) => { const [r, g, b] = at(x, y); const mx = Math.max(r, g, b), mn = Math.min(r, g, b); return mx - mn < 32 && mx < 235 && mx > 70; };
  const starNear = (x, y) => { for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (isStar(x + dx, y + dy)) return true; return false; };
  for (const axis of [821, 822, 823, 824, 825, 826, 827, 828, 829, 830]) {
    let sum = 0, n = 0;
    for (let y = 1100; y < 1162; y++) for (let x = 795; x < 876; x++) {
      const mx = 2 * axis - x;
      if (mx < 0 || mx >= W) continue;
      if (starNear(x, y) || starNear(mx, y)) continue;
      const a = at(x, y), b = at(mx, y);
      sum += Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]); n += 3;
    }
    console.log('axis', axis, 'mean', (sum / n).toFixed(2));
  }
})();

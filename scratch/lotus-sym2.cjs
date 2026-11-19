const sharp = require('sharp');
(async () => {
  const { data, info } = await sharp('reference/shri-chakra.jpg').raw().toBuffer({ resolveWithObject: true });
  const W = info.width, C = info.channels;
  const isStar = (x, y) => {
    const i = (y * W + x) * C;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    return mx - mn < 32 && mx < 235 && mx > 70;
  };
  // dilate star by checking 5x5 neighbourhood
  const starNear = (x, y) => {
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) if (isStar(x + dx, y + dy)) return true;
    return false;
  };
  for (const axis of [830, 831, 832, 833, 834, 835, 836, 837]) {
    let sum = 0, n = 0, maxd = 0;
    for (let y = 1100; y < 1162; y++) {
      for (let x = 795; x < 876; x++) {
        const mx = 2 * axis - x;
        if (mx < 0 || mx >= W) continue;
        if (starNear(x, y) || starNear(mx, y)) continue;
        const i = (y * W + x) * C, j = (y * W + mx) * C;
        for (let c = 0; c < 3; c++) { const d = Math.abs(data[i + c] - data[j + c]); sum += d; if (d > maxd) maxd = d; }
        n += 3;
      }
    }
    console.log('axis', axis, 'n', n, 'mean', (sum / n).toFixed(2), 'max', maxd);
  }
})();

const sharp = require('sharp');
(async () => {
  const { data, info } = await sharp('reference/shri-chakra.jpg').raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, C = info.channels;
  // star silhouette (precomputed candidate: greyish low-sat, not near-white/navy), dilated 6
  const isStar = (x, y) => {
    const i = (y * W + x) * C;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    return mx - mn < 32 && mx < 235 && mx > 70;
  };
  const starNear = (x, y, R) => {
    for (let dy = -R; dy <= R; dy += 2) for (let dx = -R; dx <= R; dx += 2) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || nx >= W || ny < 0 || ny >= H) continue;
      if (isStar(nx, ny)) return true;
    }
    return false;
  };
  // test symmetry axes over the BR lotus region x 795..885, y 1105..1177
  for (const axis of [837, 838, 839, 840, 841, 842]) {
    let sum = 0, n = 0, maxd = 0;
    for (let y = 1100; y < 1178; y++) {
      for (let x = 795; x < 886; x++) {
        const mx = axis + (axis - x); // mirror position must stay in image
        if (mx < 0 || mx >= W) continue;
        if (starNear(x, y, 4) || starNear(Math.round(mx), y, 4)) continue;
        const i = (y * W + x) * C, j = (y * W + Math.round(mx)) * C;
        for (let c = 0; c < 3; c++) { const d = Math.abs(data[i + c] - data[j + c]); sum += d; if (d > maxd) maxd = d; }
        n += 3;
      }
    }
    console.log('axis', axis, 'n', n, 'meanAbsDiff', (sum / n).toFixed(2), 'max', maxd);
  }
})();

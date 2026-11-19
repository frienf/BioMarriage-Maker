const sharp = require('sharp');
(async () => {
  const f = 'assets/frames/garuda.jpg';
  const { data, info } = await sharp(f).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height;
  let minX = W, maxX = -1, minY = H, maxY = -1;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 3;
      if (Math.min(data[i], data[i + 1], data[i + 2]) < 245) {
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
      }
    }
  }
  console.log('outermost drawn px: x', minX, '..', maxX, ' y', minY, '..', maxY);
  console.log('margins print px: L', minX, 'R', W - 1 - maxX, 'T', minY, 'B', H - 1 - maxY);
  console.log('margins CSS px: L', minX / 2, 'R', (W - 1 - maxX) / 2, 'T', minY / 2, 'B', (H - 1 - maxY) / 2);
  // zero art pixels in the outer 40px band?
  const band = (x0, y0, w, h) => {
    let s = 0;
    for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) {
      const i = (y * W + x) * 3;
      if (Math.min(data[i], data[i + 1], data[i + 2]) < 245) s++;
    }
    return s;
  };
  console.log('art px in outer 40px band: L', band(0, 40, 40, H - 80), 'R', band(W - 40, 40, 40, H - 80), 'T', band(40, 0, W - 80, 40), 'B', band(40, H - 40, W - 80, 40));
})().catch(e => { console.error(e); process.exit(1); });

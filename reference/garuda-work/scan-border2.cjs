const sharp = require('sharp');
(async () => {
  const { data, info } = await sharp('assets/frames/garuda.jpg').removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height;
  const lum = (x, y) => { const i = (y * W + x) * 3; return (data[i] + data[i + 1] + data[i + 2]) / 3; };
  const ART = 237;
  // left: rightmost art pixel per row, y 250..2130, x 0..320
  let maxX = 0, maxY = 0;
  for (let y = 250; y <= 2130; y++) {
    for (let x = 0; x <= 320; x++) {
      if (lum(x, y) < ART) { if (x > maxX) { maxX = x; maxY = y; } }
    }
  }
  console.log('left border: max art x', maxX, 'at y', maxY);
  // right: leftmost art pixel per row
  let minX = W, minY = 0;
  for (let y = 250; y <= 2130; y++) {
    for (let x = W - 1; x >= W - 320; x--) {
      if (lum(x, y) < ART) { if (x < minX) { minX = x; minY = y; } }
    }
  }
  console.log('right border: min art x', minX, 'at y', minY);
  // top: lowest art pixel per column (excluding the frame group x 520..1120? include all, note where)
  let maxYart = 0, maxXat = 0;
  for (let x = 0; x < W; x += 1) {
    for (let y = 230; y >= 0; y--) {
      if (lum(x, y) < ART) { if (y > maxYart) { maxYart = y; maxXat = x; } break; }
    }
  }
  console.log('top: lowest art y', maxYart, 'at x', maxXat);
  // bottom: highest art pixel per column
  let minYart = H, minXat = 0;
  for (let x = 0; x < W; x += 1) {
    for (let y = H - 1; y >= H - 400; y--) {
      if (lum(x, y) < ART) { if (y < minYart) { minYart = y; minXat = x; } break; }
    }
  }
  console.log('bottom: highest art y', minYart, 'at x', minXat);
})().catch(e => { console.error(e); process.exit(1); });

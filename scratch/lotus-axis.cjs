const sharp = require('sharp');
(async () => {
  const { data, info } = await sharp('reference/shri-chakra.jpg').raw().toBuffer({ resolveWithObject: true });
  const W = info.width, C = info.channels;
  const sat = (x, y) => { const i = (y * W + x) * C; const r = data[i], g = data[i + 1], b = data[i + 2]; return Math.max(r, g, b) - Math.min(r, g, b); };
  // lotus = gold (saturated, not too dark). find bbox of saturated pixels in corner region x 780..896, y 1050..1180
  let minX = W, maxX = 0, minY = info.height, maxY = 0;
  for (let y = 1050; y < 1180; y++) for (let x = 780; x < 896; x++) {
    if (sat(x, y) > 40 && data[(y * W + x) * C] > 90) { if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
  }
  console.log('BR lotus bbox', minX, minY, maxX, maxY, 'axis', (minX + maxX) / 2);
  // apex: topmost saturated pixel and its x span
  for (let y = minY; y < minY + 30; y++) { let fx = W, lx = -1; for (let x = 780; x < 896; x++) if (sat(x, y) > 40 && data[(y * W + x) * C] > 90) { if (x < fx) fx = x; if (x > lx) lx = x; } if (fx <= lx) console.log('y', y, 'x', fx, '-', lx, 'mid', (fx + lx) / 2); }
  // BL lotus for reference: bbox x 0..120, y 1050..1180
  minX = W; maxX = 0; minY = info.height; maxY = 0;
  for (let y = 1050; y < 1180; y++) for (let x = 0; x < 120; x++) {
    if (sat(x, y) > 40 && data[(y * W + x) * C] > 90) { if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
  }
  console.log('BL lotus bbox', minX, minY, maxX, maxY, 'axis', (minX + maxX) / 2);
})();

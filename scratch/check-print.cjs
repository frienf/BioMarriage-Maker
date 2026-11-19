const sharp = require('sharp');
(async () => {
  const { data, info } = await sharp('assets/frames/shri-chakra.jpg').raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, C = info.channels;
  const px = (x, y) => [data[(y * W + x) * C], data[(y * W + x) * C + 1], data[(y * W + x) * C + 2]];
  const ok = (c) => c[0] >= 245 && c[1] >= 245 && c[2] >= 245;
  let bad = 0, first = null;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (x >= 40 && x < W - 40 && y >= 40 && y < H - 40) continue;
    if (!ok(px(x, y))) { bad++; if (!first) first = [x, y]; }
  }
  console.log('outer 40px band non-white px:', bad, first ? 'first at ' + first : '');
  // locate outermost drawn (<245) pixel per side
  const find = (fn) => { let v = -1; for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) if (!ok(px(x, y))) { v = fn(v, x, y); } return v; };
  let minX = W, maxX = -1, minY = H, maxY = -1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { if (!ok(px(x, y))) { if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; } }
  console.log('drawn bbox print px', minX, maxX, minY, maxY);
  console.log('margins print px L/R/T/B:', minX, W - 1 - maxX, minY, H - 1 - maxY, '(CSS:', minX / 2, (W - 1 - maxX) / 2, minY / 2, (H - 1 - maxY) / 2, ')');
  // sparkle corner scan (print coords ~ BR corner): find non-white dark pixels in x>1420, y>1980
  let sparkle = 0;
  for (let y = 1980; y < H; y++) for (let x = 1400; x < W; x++) { const c = px(x, y); if (c[0] < 200 || c[1] < 200 || c[2] < 200) sparkle++; }
  console.log('dark px in BR corner zone (expect only art):', sparkle);
})();

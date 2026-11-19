const sharp = require('sharp');
(async () => {
  const BOX = { x: 795, y: 1100, w: 100, h: 92 };
  const AXIS = 1660;
  const { data, info } = await sharp('reference/shri-chakra.jpg').raw().toBuffer({ resolveWithObject: true });
  const W = info.width, C = info.channels;
  const at = (x, y) => { const i = (y * W + x) * C; return [data[i], data[i + 1], data[i + 2]]; };
  const out = Buffer.alloc(BOX.w * BOX.h * 3);
  // left: original, middle: |diff| heatmap, right: mirror
  const mirrorX = (x) => AXIS - x;
  for (let y = 0; y < BOX.h; y++) for (let x = 0; x < BOX.w; x++) {
    const a = at(BOX.x + x, BOX.y + y);
    const b = at(mirrorX(BOX.x + x), BOX.y + y);
    const d = Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);
    const i = (y * BOX.w + x) * 3;
    const v = d > 90 ? 255 : d > 50 ? 150 : d > 25 ? 60 : 0;
    out[i] = v; out[i + 1] = v; out[i + 2] = v;
  }
  await sharp(out, { raw: { width: BOX.w, height: BOX.h, channels: 3 } }).resize(BOX.w * 8, BOX.h * 8, { kernel: 'nearest' }).png().toFile('reference/shri-diff-map.png');
})();

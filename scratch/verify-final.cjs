const sharp = require('sharp');
(async () => {
  const BOX = { x: 790, y: 1100, w: 106, h: 92 };
  const AXIS = 896;
  const { data, info } = await sharp('reference/shri-chakra-repaired.png').raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, C = info.channels;
  const at = (x, y) => { const i = (y * W + x) * C; return [data[i], data[i + 1], data[i + 2]]; };
  let sum = 0, n = 0, mx = 0;
  for (let y = BOX.y; y < BOX.y + BOX.h; y++) for (let x = BOX.x; x < BOX.x + BOX.w; x++) {
    const a = at(x, y), b = at(AXIS - x, y);
    const d = Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);
    sum += d; n += 3; if (d > mx) mx = d;
  }
  console.log('repaired vs BL-flop: mean', (sum / n).toFixed(2), 'max', mx);
})();

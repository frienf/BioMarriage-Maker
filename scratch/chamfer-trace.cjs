const sharp = require('sharp');
(async () => {
  const { data, info } = await sharp('assets/frames/shri-chakra.jpg').raw().toBuffer({ resolveWithObject: true });
  const W = info.width, C = info.channels;
  const lum = (x, y) => { const i = (y * W + x) * C; return 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]; };
  // trace the inner face of the thin gold line on the top-left chamfer:
  // walk the diagonal from (1058, 338) to (1105, 295) and find, at each x, the first bright run start below/left of the line
  for (let x = 1056; x <= 1106; x += 2) {
    // find y where the pixel becomes cream (>235) scanning downward from 290
    let face = -1;
    for (let y = 290; y < 345; y++) { if (lum(x, y) > 235) { face = y; break; } }
    console.log('x', x, 'faceY', face);
  }
  console.log('bottom-left chamfer:');
  for (let x = 1056; x <= 1106; x += 2) {
    let face = -1;
    for (let y = 700; y >= 660; y--) { if (lum(x, y) > 235) { face = y; break; } }
    console.log('x', x, 'faceY', face);
  }
})();

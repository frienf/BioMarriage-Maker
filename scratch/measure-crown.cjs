const sharp = require('sharp');
(async () => {
  const { data, info } = await sharp('assets/frames/shri-chakra.jpg').raw().toBuffer({ resolveWithObject: true });
  const W = info.width, C = info.channels;
  const lum = (x, y) => { const i = (y * W + x) * C; return 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]; };
  for (const t of [210, 220, 232]) {
    let minX = W, maxX = -1, minY = info.height, maxY = 0;
    for (let y = 130; y < 520; y++) for (let x = 640; x < 960; x++) if (lum(x, y) < t) { if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
    console.log('threshold', t, 'bbox', minX, minY, maxX, maxY);
  }
  // crown apex (top teardrop): scan col x=840 for dark pixels y 100..250
  for (let y = 130; y < 260; y++) if (lum(840, y) < 225) { console.log('apexFirstDark y=', y); break; }
  let lowY = 0; for (let y = 460; y < 520; y++) for (let x = 640; x < 960; x++) if (lum(x, y) < 220) { if (y > lowY) lowY = y; }
  console.log('crown lowest px (t<220):', lowY);
})();

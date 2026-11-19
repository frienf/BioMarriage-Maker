const sharp = require('sharp');
(async () => {
  const { data, info } = await sharp('reference/shri-chakra.jpg').raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, C = info.channels;
  const lum = (x, y) => { const i = (y * W + x) * C; return 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]; };
  console.log('LEFT/RIGHT inner boundary (first/last dark<150) per row:');
  for (let y = 24; y < H; y += 40) {
    let f = -1, l = -1;
    for (let x = 0; x < W; x++) { if (lum(x, y) < 150) { if (f < 0) f = x; } if (lum(x, y) < 150) l = x; }
    console.log(`y=${y} left=${f} right=${l}`);
  }
  console.log('TOP/BOTTOM per column:');
  for (let x = 24; x < W; x += 40) {
    let f = -1, l = -1;
    for (let y = 0; y < H; y++) { if (lum(x, y) < 150) { if (f < 0) f = y; } if (lum(x, y) < 150) l = y; }
    console.log(`x=${x} top=${f} bottom=${l}`);
  }
  // fine vertical sweep near suspected steps, left side
  console.log('left edge fine:');
  for (const y of [90,110,130,150,170,190,210,230,250,270,290,380,400,420,820,840,860,880,900,920,940,960,980,1000,1030,1050,1100,1140,1150,1160,1170]) {
    let f = -1; for (let x = 0; x < W; x++) if (lum(x, y) < 150) { f = x; break; }
    console.log(`y=${y} leftDark=${f}`);
  }
})();

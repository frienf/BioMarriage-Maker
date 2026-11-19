const sharp = require('sharp');
(async () => {
  const { data, info } = await sharp('reference/shri-chakra.jpg').raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, C = info.channels;
  const sat = (x, y) => { const i = (y * W + x) * C; return Math.max(data[i], data[i + 1], data[i + 2]) - Math.min(data[i], data[i + 1], data[i + 2]); };
  // apex rows: rows where exactly a small saturated span exists (lotus apex)
  for (const y of [1095, 1100, 1102, 1104, 1106, 1108, 1110, 1112, 1114, 1116, 1118, 1120]) {
    let f = -1, l = -1;
    for (let x = 795; x < 886; x++) if (sat(x, y) > 40 && data[(y * W + x) * C] > 90) { if (f < 0) f = x; l = x; }
    console.log('y', y, 'span', f, '-', l, 'mid', f >= 0 ? ((f + l) / 2).toFixed(1) : 'none');
  }
})();

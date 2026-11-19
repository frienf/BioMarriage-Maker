const sharp = require('sharp');
(async () => {
  const { data, info } = await sharp('assets/frames/shri-chakra.jpg').raw().toBuffer({ resolveWithObject: true });
  const W = info.width, C = info.channels;
  const lum = (x, y) => { const i = (y * W + x) * C; return 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]; };
  for (const x of [640, 645, 650, 660, 700, 930, 945, 959]) {
    const hits = [];
    for (let y = 130; y < 520; y++) if (lum(x, y) < 215) hits.push(`${y}:${lum(x, y) | 0}`);
    console.log('x', x, '->', hits.slice(0, 12).join(' '), hits.length > 12 ? `... (${hits.length} hits)` : '');
  }
})();

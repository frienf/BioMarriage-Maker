const sharp = require('sharp');
(async () => {
  const { data, info } = await sharp('assets/frames/garuda.jpg').removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width;
  const px = (x, y) => { const i = (y * W + x) * 3; return [data[i], data[i + 1], data[i + 2]]; };
  for (let y = 1980; y <= 2030; y++) console.log(y, px(794, y).join(','));
  console.log('--- left edge x=180..186, y=500..510');
  for (let x = 176; x <= 188; x++) console.log(x, px(x, 500).join(','));
  console.log('--- right edge x=1400..1414, y=500');
  for (let x = 1400; x <= 1414; x++) console.log(x, px(x, 500).join(','));
})().catch(e => { console.error(e); process.exit(1); });

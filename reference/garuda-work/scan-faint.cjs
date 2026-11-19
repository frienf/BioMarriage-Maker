const sharp = require('sharp');
(async () => {
  const { data, info } = await sharp('assets/frames/garuda.jpg').removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width;
  const px = (x, y) => { const i = (y * W + x) * 3; return [data[i], data[i + 1], data[i + 2]]; };
  for (let y = 726; y <= 737; y++) {
    const vals = [];
    for (let x = 770; x <= 830; x += 4) vals.push(`${x}:${px(x, y).join(',')}`);
    console.log(y, vals.join('  '));
  }
})().catch(e => { console.error(e); process.exit(1); });

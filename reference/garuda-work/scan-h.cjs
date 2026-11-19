const sharp = require('sharp');
(async () => {
  const { data, info } = await sharp('assets/frames/garuda.jpg').removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width;
  const px = (x, y) => { const i = (y * W + x) * 3; return [data[i], data[i + 1], data[i + 2]]; };
  const y = 510;
  for (let x = 550; x <= 1120; x += 4) {
    const [r, g, b] = px(x, y);
    console.log(x, r, g, b);
  }
})().catch(e => { console.error(e); process.exit(1); });

const sharp = require('sharp');
(async () => {
  const { data, info } = await sharp('assets/frames/garuda.jpg').removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height;
  const px = (x, y) => { const i = (y * W + x) * 3; return [data[i], data[i + 1], data[i + 2]]; };
  const cx = 834;
  for (let y = 150; y < 800; y += 8) {
    const [r, g, b] = px(cx, y);
    console.log(y, r, g, b);
  }
})().catch(e => { console.error(e); process.exit(1); });

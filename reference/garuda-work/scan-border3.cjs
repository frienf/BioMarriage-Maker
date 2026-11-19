const sharp = require('sharp');
(async () => {
  const { data, info } = await sharp('assets/frames/garuda.jpg').removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height;
  const lum = (x, y) => { const i = (y * W + x) * 3; return (data[i] + data[i + 1] + data[i + 2]) / 3; };
  const ART = 212;
  for (const y of [500, 700, 900, 1100, 1300, 1500, 1700, 1880, 1980, 2060]) {
    let lx = -1;
    for (let x = 0; x <= 340; x++) if (lum(x, y) < ART) lx = x;
    let rx = W + 1;
    for (let x = W - 1; x >= W - 340; x--) if (lum(x, y) < ART) rx = x;
    console.log('y', y, 'rightmost art L', lx, 'leftmost art R', rx);
  }
  for (const x of [300, 500, 794, 1050, 1250, 1450]) {
    let by = H + 1;
    for (let y = H - 1; y >= H - 460; y--) if (lum(x, y) < ART) by = y;
    console.log('x', x, 'lowest art from bottom (top edge of bottom art)', by);
  }
})().catch(e => { console.error(e); process.exit(1); });

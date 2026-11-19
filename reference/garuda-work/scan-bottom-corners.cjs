const sharp = require('sharp');
(async () => {
  const { data, info } = await sharp('assets/frames/garuda.jpg').removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height;
  const lum = (x, y) => { const i = (y * W + x) * 3; return (data[i] + data[i + 1] + data[i + 2]) / 3; };
  const ART = 212;
  console.log('--- bottom: topmost art per column, y window 1700..2130');
  for (let x = 0; x < W; x += 20) {
    let top = -1;
    for (let y = 1690; y <= H - 1; y++) if (lum(x, y) < ART) { top = y; break; }
    if (top >= 0) console.log('x', x, 'topmost art y', top);
  }
  console.log('--- left corner flourish: rightmost art per row, y 1900..2130, x 0..420');
  for (const y of [1900, 1930, 1960, 1990, 2020, 2060, 2100, 2130]) {
    let lx = -1;
    for (let x = 0; x <= 420; x++) if (lum(x, y) < ART) lx = x;
    console.log('y', y, 'rightmost art L', lx);
  }
  console.log('--- right corner flourish: leftmost art per row, y 1700..2130, x 1180..1588');
  for (const y of [1700, 1730, 1760, 1790, 1820, 1850, 1880, 1910, 1940, 1980, 2020, 2060, 2100, 2130]) {
    let rx = W + 1;
    for (let x = W - 1; x >= 1180; x--) if (lum(x, y) < ART) rx = x;
    console.log('y', y, 'leftmost art R', rx);
  }
})().catch(e => { console.error(e); process.exit(1); });

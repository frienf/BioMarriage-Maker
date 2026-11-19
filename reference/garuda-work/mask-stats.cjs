const sharp = require('sharp');
(async () => {
  const { data, info } = await sharp('reference/garuda-sparkle-mask.png').raw().toBuffer({ resolveWithObject: true });
  let min = 255, max = 0, zeros = 0, low = 0, mid = 0, high = 0;
  for (const v of data) {
    if (v < min) min = v; if (v > max) max = v;
    if (v === 0) zeros++; else if (v < 60) low++; else if (v < 200) mid++; else high++;
  }
  console.log('channels', info.channels, 'min', min, 'max', max, 'zeros', zeros, '1-60', low, '60-200', mid, '>200', high, 'total', data.length);
})().catch(e => { console.error(e); process.exit(1); });

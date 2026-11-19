const sharp = require('sharp');
(async () => {
  const { data, info } = await sharp('assets/frames/garuda.jpg').removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height;
  const hist = new Map();
  for (let y = 300; y < 1900; y += 3) for (let x = 300; x < 1400; x += 3) {
    const i = (y * W + x) * 3;
    // exclude watermark centre roughly (x 480..1130, y 640..1330) to see the pure field
    if (x > 480 && x < 1130 && y > 640 && y < 1330) continue;
    const lum = (data[i] + data[i + 1] + data[i + 2]) / 3;
    const q = Math.floor(lum / 4) * 4;
    hist.set(q, (hist.get(q) || 0) + 1);
  }
  for (const q of [...hist.keys()].sort((a, b) => a - b)) console.log('lum', q, '-', q + 3, hist.get(q));
})().catch(e => { console.error(e); process.exit(1); });

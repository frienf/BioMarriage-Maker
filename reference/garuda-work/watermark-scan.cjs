const sharp = require('sharp');
(async () => {
  const { data, info } = await sharp('reference/garuda.jpg').removeAlpha().raw().toBuffer({ resolveWithObject: true });
  // scan watermark zone x 250..650, y 400..780
  let minV = 255, minPx = null, minLum = 255;
  const hist = new Map();
  for (let y = 400; y < 780; y++) {
    for (let x = 250; x < 650; x++) {
      const i = (y * info.width + x) * 3;
      const v = (data[i] + data[i + 1] + data[i + 2]) / 3;
      if (v < minV) { minV = v; minPx = [x, y, data[i], data[i + 1], data[i + 2]]; }
      const q = Math.floor(v / 8) * 8;
      hist.set(q, (hist.get(q) || 0) + 1);
    }
  }
  console.log('darkest watermark px:', minPx, 'mean', minV.toFixed(1));
  const qs = [...hist.entries()].sort((a, b) => a[0] - b[0]);
  for (const [q, c] of qs) console.log('lum bucket', q, c);
})().catch(e => { console.error(e); process.exit(1); });

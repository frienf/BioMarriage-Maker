const sharp = require('sharp');
(async () => {
  const W = 896, H = 1200, y = H - 120;
  const a = await sharp('reference/garuda.jpg').extract({ left: 0, top: y, width: 160, height: 120 }).flop().raw().toBuffer();
  const b = await sharp('reference/garuda.jpg').extract({ left: W - 160, top: y, width: 160, height: 120 }).raw().toBuffer();
  let minX = 999, maxX = -1, minY = 999, maxY = -1, cnt = 0;
  for (let yy = 0; yy < 120; yy++) {
    for (let xx = 0; xx < 160; xx++) {
      const i = (yy * 160 + xx) * 3;
      const d = Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]);
      if (d > 90) { cnt++; if (xx < minX) minX = xx; if (xx > maxX) maxX = xx; if (yy < minY) minY = yy; if (yy > maxY) maxY = yy; }
    }
  }
  console.log('diff>90 bbox local (tile 0..159):', minX, minY, maxX, maxY, 'count', cnt);
  console.log('BR global: x', W - 160 + minX, '..', W - 160 + maxX, ' y', y + minY, '..', y + maxY);
})().catch(e => { console.error(e); process.exit(1); });

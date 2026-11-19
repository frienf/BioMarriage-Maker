const sharp = require('sharp');
(async () => {
  const W = 896, H = 1200, TILE = 200, y = H - TILE;
  const a = await sharp('reference/garuda.jpg').extract({ left: 0, top: y, width: TILE, height: TILE }).flop().toBuffer();
  const b = await sharp('reference/garuda.jpg').extract({ left: W - TILE, top: y, width: TILE, height: TILE }).toBuffer();
  await sharp(a).jpeg({ quality: 90 }).toFile('reference/garuda-work/bl-flop-200.jpg');
  await sharp(b).jpeg({ quality: 90 }).toFile('reference/garuda-work/br-200.jpg');
  // diff with lower threshold
  const ar = await sharp(a).raw().toBuffer();
  const br = await sharp(b).raw().toBuffer();
  let counts = [0, 0, 0, 0];
  for (let i = 0; i < ar.length; i += 3) {
    const d = Math.abs(ar[i] - br[i]) + Math.abs(ar[i + 1] - br[i + 1]) + Math.abs(ar[i + 2] - br[i + 2]);
    if (d <= 45) counts[0]++; else if (d <= 90) counts[1]++; else if (d <= 180) counts[2]++; else counts[3]++;
  }
  console.log('<=45:', counts[0], '46-90:', counts[1], '91-180:', counts[2], '>180:', counts[3], 'total px', TILE * TILE);
})().catch(e => { console.error(e); process.exit(1); });

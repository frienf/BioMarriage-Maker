const sharp = require('sharp');
(async () => {
  const keep = new Uint8Array(160 * 200).fill(0);
  keep[125 * 160 + 100] = 255; keep[126 * 160 + 101] = 255; keep[127 * 160 + 100] = 255;
  const dil = await sharp(Buffer.from(keep), { raw: { width: 160, height: 200, channels: 1 } }).blur(2).raw().toBuffer();
  let mx = 0, sum = 0; for (const v of dil) { if (v > mx) mx = v; sum += v; }
  console.log('blur(2) max', mx, 'sum', sum);
  const blur15 = await sharp(Buffer.from(keep), { raw: { width: 160, height: 200, channels: 1 } }).blur(1.5).raw().toBuffer();
  let mx2 = 0; for (const v of blur15) { if (v > mx2) mx2 = v; }
  console.log('blur(1.5) max', mx2);
})().catch(e => { console.error(e); process.exit(1); });

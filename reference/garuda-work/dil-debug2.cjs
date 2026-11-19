const sharp = require('sharp');
(async () => {
  const keep = new Uint8Array(160 * 200).fill(0);
  for (let y = 80; y < 110; y++) for (let x = 80; x < 110; x++) keep[y * 160 + x] = 255;
  const dil = await sharp(Buffer.from(keep), { raw: { width: 160, height: 200, channels: 1 } }).blur(2).raw().toBuffer();
  let mx = 0, cnt25 = 0; for (const v of dil) { if (v > mx) mx = v; if (v > 25) cnt25++; }
  console.log('filled rect blur(2) max', mx, 'px>25', cnt25);
  // try without blur, straight dilate via threshold of blurred
  const dil3 = await sharp(Buffer.from(keep), { raw: { width: 160, height: 200, channels: 1 } }).blur(3).raw().toBuffer();
  mx = 0; cnt25 = 0; for (const v of dil3) { if (v > mx) mx = v; if (v > 25) cnt25++; }
  console.log('filled rect blur(3) max', mx, 'px>25', cnt25);
})().catch(e => { console.error(e); process.exit(1); });

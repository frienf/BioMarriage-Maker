const sharp = require('sharp');
(async () => {
  const keep = new Uint8Array(32000).fill(0);
  for (let i = 0; i < keep.length; i += 7) keep[i] = 255;
  const dil = await sharp(Buffer.from(keep), { raw: { width: 160, height: 200, channels: 1 } }).blur(2).raw().toBuffer();
  console.log('typeof dil', typeof dil, 'len', dil.length, 'dil[100]', dil[100]);
  const out = Buffer.alloc(32000);
  for (let i = 0; i < dil.length; i++) out[i] = Math.max(0, Math.min(255, Math.round((dil[i] - 25) * (255 / 180))));
  let mx = 0, nz = 0; for (const v of out) { if (v > mx) mx = v; if (v > 0) nz++; }
  console.log('out max', mx, 'nonzero', nz, 'dil max', Math.max(...dil));
})().catch(e => { console.error(e); process.exit(1); });

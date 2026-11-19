const sharp = require('sharp');
(async () => {
  // 1) reference pre-transformed into the print layout (art scaled 1504x2014 at (42,116) on white 1588x2246)
  const scaled = await sharp('reference/garuda.jpg').resize(1504, 2014, { kernel: 'lanczos3' }).raw().toBuffer({ resolveWithObject: true });
  const canvas = await sharp({ create: { width: 1588, height: 2246, channels: 3, background: { r: 255, g: 255, b: 255 } } })
    .composite([{ input: await sharp(scaled.data, { raw: { width: 1504, height: 2014, channels: 3 } }).png().toBuffer(), left: 42, top: 116 }])
    .removeAlpha().toBuffer();
  // 2) alpha-scale the art to 50%
  const { data, info } = await sharp(canvas).raw().toBuffer({ resolveWithObject: true });
  const alpha = Buffer.alloc(info.width * info.height).fill(128);
  // 3) render at DSF=1 already exists? render fresh here is not possible; read from matrix (DSF=2) and resize to 1588x2246
  const render = await sharp('reference/garuda-work/en-max.jpg').resize(1588, 2246, { kernel: 'lanczos3' }).raw().toBuffer();
  const out = Buffer.alloc(info.width * info.height * 3);
  for (let i = 0, p = 0; p < data.length; i += 3) {
    out[p] = Math.round((data[i] + render[i]) / 2);
    out[p + 1] = Math.round((data[i + 1] + render[i + 1]) / 2);
    out[p + 2] = Math.round((data[i + 2] + render[i + 2]) / 2);
  }
  await sharp(out, { raw: { width: 1588, height: 2246, channels: 3 } }).jpeg({ quality: 90 }).toFile('reference/garuda-work/overlay-50pct.jpg');
  console.log('overlay written');
})().catch(e => { console.error(e); process.exit(1); });

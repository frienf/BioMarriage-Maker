const sharp = require('sharp');
(async () => {
  const art = await sharp('reference/garuda.jpg').resize(1504, 2014, { kernel: 'lanczos3' }).png().toBuffer();
  const canvas = await sharp({ create: { width: 1588, height: 2246, channels: 3, background: { r: 255, g: 255, b: 255 } } })
    .composite([{ input: art, left: 42, top: 116 }])
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const render = await sharp('reference/garuda-work/en-max.jpg').resize(1588, 2246, { kernel: 'lanczos3' }).raw().toBuffer();
  const out = Buffer.alloc(canvas.info.width * canvas.info.height * 3);
  for (let p = 0; p < canvas.data.length; p += 3) {
    out[p] = Math.round((canvas.data[p] + render[p]) / 2);
    out[p + 1] = Math.round((canvas.data[p + 1] + render[p + 1]) / 2);
    out[p + 2] = Math.round((canvas.data[p + 2] + render[p + 2]) / 2);
  }
  await sharp(out, { raw: { width: 1588, height: 2246, channels: 3 } }).jpeg({ quality: 90 }).toFile('reference/garuda-work/overlay-50pct.jpg');
  console.log('overlay written');
})().catch(e => { console.error(e); process.exit(1); });

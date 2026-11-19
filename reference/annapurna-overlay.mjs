import sharp from 'sharp';

const SCALE = 1506 / 896 / 2;
const OX = 41 / 2;
const OY = (2246 - 2017) / 2 / 2;
console.log('css scale', SCALE, 'offset x', OX, 'offset y', OY);

const src = 'Design Template/image_3564d7eb.jpg';
const rsW = Math.round(896 * SCALE);
const rsH = Math.round(1200 * SCALE);
console.log('resized source', rsW, rsH);

const refInSheet = await sharp(src).resize(rsW, rsH, { kernel: 'lanczos3' }).jpeg({ quality: 95 }).toBuffer();
const refCanvas = await sharp({ create: { width: 794, height: 1123, channels: 3, background: { r: 255, g: 255, b: 255 } } })
  .composite([{ input: refInSheet, left: Math.round(OX), top: Math.round(OY) }])
  .png()
  .toBuffer();
const sheet794 = await sharp('assets/frames/annapurna.jpg').resize(794, 1123, { kernel: 'lanczos3' }).png().toBuffer();
const halfMask = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="794" height="1123"><rect width="794" height="1123" fill="white" fill-opacity="0.5"/></svg>`
);
const sheet50 = await sharp(sheet794).composite([{ input: halfMask, blend: 'dest-out' }]).png().toBuffer();
await sharp(refCanvas).composite([{ input: sheet50 }]).jpeg({ quality: 92 }).toFile('reference/annapurna-overlay.jpg');
await sharp({ create: { width: 794 * 2 + 20, height: 1123, channels: 3, background: { r: 255, g: 255, b: 255 } } })
  .composite([{ input: refCanvas, left: 0, top: 0 }, { input: await sharp('assets/frames/annapurna.jpg').resize(794, 1123, { kernel: 'lanczos3' }).png().toBuffer(), left: 814, top: 0 }])
  .jpeg({ quality: 92 })
  .toFile('reference/annapurna-side-by-side.jpg');
console.log('overlay and side-by-side written');

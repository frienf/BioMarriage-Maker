import sharp from 'sharp';
const refScaled = await sharp('Design Template/image_f92b3fd0.jpg').resize(753, 1074, { kernel: 'lanczos3' }).toBuffer();
const refOnWhite = await sharp({ create: { width: 794, height: 1123, channels: 3, background: { r: 255, g: 255, b: 255 } } })
  .composite([{ input: refScaled, left: 21, top: 25 }])
  .png().toBuffer();
const render = await sharp('reference/jagannath-soft-max-en.png').toBuffer();
const overlay = await sharp(refOnWhite)
  .composite([{ input: render, blend: 'overlay' }])
  .flatten({ background: { r: 255, g: 255, b: 255 } })
  .jpeg({ quality: 88 }).toBuffer();
await sharp(overlay).toFile('reference/jagannath-soft-overlay-50pct.jpg');
console.log('done');

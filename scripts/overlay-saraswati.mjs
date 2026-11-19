import sharp from 'sharp';

// Phase 2 transform: scale ref by 1506/896 (=1506x2017), offset (41,114.5) on 1588x2246.
// For 794x1123 sheet: scale = 1506/896/2 = 0.8404, offset = (20.5, 57.25).
const scale = (1506 / 896) / 2;
const offX = Math.round(41 / 2); // 20
const offY = Math.round(114.5 / 2); // 57

const ref = sharp('Design Template/image_d6a38b0.jpg');
const scaledW = Math.round(896 * scale); // 753
const scaledH = Math.round(1200 * scale); // 1009
const refRgba = await ref.resize(scaledW, scaledH, { kernel: 'lanczos3' }).ensureAlpha().png().toBuffer();

// Halve the alpha channel for 50% opacity.
const { data, info } = await sharp(refRgba).raw().toBuffer({ resolveWithObject: true });
for (let i = 3; i < data.length; i += 4) data[i] = 127;
const halfAlpha = await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toBuffer();

const print = await sharp('assets/frames/saraswati-vidya.jpg')
  .resize(794, 1123, { kernel: 'lanczos3' })
  .png()
  .toBuffer();

await sharp(print)
  .composite([{ input: halfAlpha, left: offX, top: offY }])
  .jpeg({ quality: 90 })
  .toFile('docs/superpowers/specs/overlay-saraswati-vidya.jpg');

console.log('overlay written to docs/superpowers/specs/overlay-saraswati-vidya.jpg');
console.log('transform: scale', scale, 'offset', offX, offY, 'ref size', scaledW, 'x', scaledH);

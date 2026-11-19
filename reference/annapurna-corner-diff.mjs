import sharp from 'sharp';

// Compare the BR corner crop with the mirrored BL crop to locate the sparkle
// and check registration before pasting it back as the repair.
const W = 896, H = 1200;
const AXIS = W - 1;
// Candidate sparkle box in source px (initial guess from the 4x inspection).
const box = { x: 810, y: 1115, w: 66, h: 62 };

const br = await sharp('Design Template/image_3564d7eb.jpg')
  .extract({ left: box.x, top: box.y, width: box.w, height: box.h })
  .raw()
  .toBuffer();
const bl = await sharp('Design Template/image_3564d7eb.jpg')
  .extract({ left: AXIS - box.x - box.w + 1, top: box.y, width: box.w, height: box.h })
  .flop()
  .raw()
  .toBuffer();

let maxd = 0, over30 = 0, over15 = 0, worst = null;
for (let i = 0; i < br.length; i += 3) {
  const d = Math.abs(br[i] - bl[i]) + Math.abs(br[i + 1] - bl[i + 1]) + Math.abs(br[i + 2] - bl[i + 2]);
  if (d > maxd) maxd = d;
  if (d > 90) over30++;
  if (d > 45) over15++;
  if (d > 90 && !worst) worst = { i: (i / 3) | 0, d };
}
const n = (br.length / 3);
console.log('pixels', n, 'over30(>90 sum-abs)', over30, `${((100 * over30) / n).toFixed(1)}%`, 'over15(>45)', over15, `${((100 * over15) / n).toFixed(1)}%`, 'maxd', maxd, 'worst', worst);

// diff image, amplified x3 for viewing
const amp = Buffer.from(Uint8Array.from({ length: n * 3 }, (_, k) => {
  const i = 3 * ((k / 3) | 0) + (k % 3);
  return Math.min(255, Math.abs(br[i] - bl[i]) * 3);
}));
await sharp(amp, { raw: { width: box.w, height: box.h, channels: 3 } })
  .resize(box.w * 6, box.h * 6, { kernel: 'nearest' })
  .jpeg({ quality: 92 })
  .toFile('reference/annapurna-br-diff.jpg');

// side-by-side BL-flopped vs BR for eyeballing
const blFlop = await sharp('Design Template/image_3564d7eb.jpg')
  .extract({ left: AXIS - box.x - box.w + 1, top: box.y, width: box.w, height: box.h })
  .flop()
  .png()
  .toBuffer();
const brPng = await sharp('Design Template/image_3564d7eb.jpg')
  .extract({ left: box.x, top: box.y, width: box.w, height: box.h })
  .png()
  .toBuffer();
await sharp({ create: { width: box.w * 2 + 8, height: box.h, channels: 3, background: { r: 255, g: 255, b: 255 } } })
  .composite([{ input: blFlop, left: 0, top: 0 }, { input: brPng, left: box.w + 8, top: 0 }])
  .resize(box.w * 12 + 96, box.h * 6, { kernel: 'nearest' })
  .jpeg({ quality: 92 })
  .toFile('reference/annapurna-br-bl-vs-br.jpg');
console.log('diff + comparison written');

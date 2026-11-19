import sharp from 'sharp';

const AXIS = 895;
const region = { left: 780, top: 1095, width: 112, height: 88 };
const src = 'Design Template/image_3564d7eb.jpg';

const br = await sharp(src).extract(region).raw().toBuffer();
const bl = await sharp(src)
  .extract({ left: AXIS - region.left - region.width + 1, top: region.top, width: region.width, height: region.height })
  .flop()
  .raw()
  .toBuffer();

// Mask: soft ramp on the diff. Full opacity where the corners differ strongly
// (the star), zero where they are identical (the underlying corner art).
const maskPixels = Buffer.alloc(region.width * region.height);
for (let i = 0; i < br.length; i += 3) {
  const p = i / 3;
  const d = Math.abs(br[i] - bl[i]) + Math.abs(br[i + 1] - bl[i + 1]) + Math.abs(br[i + 2] - bl[i + 2]);
  maskPixels[p] = Math.max(0, Math.min(255, Math.round((d - 35) * 3)));
}
const maskRaw = await sharp(maskPixels, { raw: { width: region.width, height: region.height, channels: 1 } })
  .blur(1.6)
  .png()
  .toBuffer();
await sharp(maskRaw).resize(region.width * 6, region.height * 6, { kernel: 'nearest' }).png().toFile('reference/annapurna-sparkle-mask-6x.png');

// Preview: source with BL-flopped pasted through the mask, upscaled 4x for inspection.
const repaired = await sharp(src)
  .extract(region)
  .composite([{ input: await sharp(bl, { raw: { width: region.width, height: region.height, channels: 3 } }).png().toBuffer().then((b) => sharp(b).composite([{ input: maskRaw, blend: 'dest-in' }]).toBuffer()), left: 0, top: 0 }])
  .png()
  .toBuffer();
await sharp(repaired).resize(region.width * 6, region.height * 6, { kernel: 'nearest' }).jpeg({ quality: 95 }).toFile('reference/annapurna-br-repaired-6x.jpg');
console.log('mask and repaired preview written');

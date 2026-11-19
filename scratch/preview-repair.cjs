const sharp = require('sharp');
(async () => {
  const BOX = { x: 795, y: 1100, w: 100, h: 92 };
  const file = 'reference/shri-chakra.jpg';
  const axis = 896 - 1;
  const src = await sharp(file);
  // mirrored crop from BL corner
  const mirror = await sharp(file).extract({ left: axis - BOX.x - BOX.w + 1, top: BOX.y, width: BOX.w, height: BOX.h }).flop().toBuffer();
  const maskRaw = await sharp('reference/shri-chakra-sparkle-mask.png').raw().toBuffer({ resolveWithObject: true });
  const { width: mw, height: mh } = maskRaw.info;
  const rgba = Buffer.allocUnsafe(mw * mh * 4);
  for (let i = 0; i < mw * mh; i++) {
    rgba[i * 4] = 255; rgba[i * 4 + 1] = 255; rgba[i * 4 + 2] = 255;
    rgba[i * 4 + 3] = maskRaw.data[i]; // 1-channel gray
  }
  const masked = await sharp(mirror).ensureAlpha()
    .composite([{ input: await sharp(rgba, { raw: { width: mw, height: mh, channels: 4 } }).png().toBuffer(), blend: 'dest-in' }])
    .png().toBuffer();
  // preview: original BR corner with the masked mirror composited
  const base = await sharp(file).extract({ left: BOX.x, top: BOX.y, width: BOX.w, height: BOX.h }).png().toBuffer();
  const repaired = await sharp(base).composite([{ input: masked, left: 0, top: 0 }]).png().toBuffer();
  await sharp(repaired).resize(BOX.w * 6, BOX.h * 6, { kernel: 'nearest' }).toFile('reference/shri-br-repaired-6x.png');
  const maskPng = await sharp('reference/shri-chakra-sparkle-mask.png').resize(BOX.w * 6, BOX.h * 6, { kernel: 'nearest' }).png().toBuffer();
  await sharp(maskPng).toFile('reference/shri-mask-6x.png');
})();

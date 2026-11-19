const sharp = require('sharp');
(async () => {
  const AXIS = 896, FILE = 'reference/shri-chakra.jpg';
  const mirror = await sharp(FILE).extract({ left: 1, top: 1100, width: 106, height: 92 }).flop().toBuffer();
  const maskRaw = await sharp('reference/shri-chakra-sparkle-mask.png').raw().toBuffer({ resolveWithObject: true });
  const { width: mw, height: mh, channels: mc } = maskRaw.info;
  const rgba = Buffer.allocUnsafe(mw * mh * 4);
  for (let i = 0; i < mw * mh; i++) {
    rgba[i * 4] = 255; rgba[i * 4 + 1] = 255; rgba[i * 4 + 2] = 255;
    rgba[i * 4 + 3] = mc === 1 ? maskRaw.data[i] : maskRaw.data[i * mc + (mc - 1)];
  }
  const masked = await sharp(mirror).ensureAlpha()
    .composite([{ input: await sharp(rgba, { raw: { width: mw, height: mh, channels: 4 } }).png().toBuffer(), blend: 'dest-in' }])
    .png().toBuffer();
  await sharp(FILE).composite([{ input: masked, left: 790, top: 1100 }]).png({ compressionLevel: 9 }).toFile('reference/shri-chakra-repaired.png');
  for (const [name, box] of [['top', { left: 790, top: 1100, width: 106, height: 40 }], ['mid', { left: 790, top: 1125, width: 106, height: 45 }], ['bottom', { left: 790, top: 1150, width: 106, height: 46 }]]) {
    await sharp('reference/shri-chakra-repaired.png').extract(box).resize(box.width * 12, box.height * 12, { kernel: 'nearest' }).png().toFile('reference/shri-check-' + name + '.png');
  }
})();

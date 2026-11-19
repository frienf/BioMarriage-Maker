const sharp = require('sharp');
(async () => {
  const BOX = { x: 790, y: 1100, w: 106, h: 92 };
  const AXIS = 896;
  const file = 'reference/shri-chakra.jpg';
  const srcX = AXIS - (BOX.x + BOX.w - 1); // 896 - 895 = 1
  const mirror = await sharp(file).extract({ left: srcX, top: BOX.y, width: BOX.w, height: BOX.h }).flop().toBuffer();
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
  const base = await sharp(file).extract({ left: BOX.x, top: BOX.y, width: BOX.w, height: BOX.h }).png().toBuffer();
  const repaired = await sharp(base).composite([{ input: masked, left: 0, top: 0 }]).png().toBuffer();
  await sharp(repaired).resize(BOX.w * 9, BOX.h * 9, { kernel: 'nearest' }).toFile('reference/shri-br-repair-9x.png');
  console.log('done');
})();

const sharp = require('sharp');
(async () => {
  const BOX = { x: 790, y: 1100, w: 106, h: 92 };
  const AXIS = 1660;
  const file = 'reference/shri-chakra.jpg';
  const base = await sharp(file).extract({ left: BOX.x, top: BOX.y, width: BOX.w, height: BOX.h }).toBuffer();
  const srcX = AXIS - (BOX.x + BOX.w - 1);
  const mirror = await sharp(file).extract({ left: srcX, top: BOX.y, width: BOX.w, height: BOX.h }).flop().toBuffer();
  const maskRaw = await sharp('reference/shri-chakra-sparkle-mask.png').raw().toBuffer({ resolveWithObject: true });
  const { width: mw, height: mh, channels: mc } = maskRaw.info;
  const rgba = Buffer.allocUnsafe(mw * mh * 4);
  for (let i = 0; i < mw * mh; i++) {
    rgba[i * 4] = 255; rgba[i * 4 + 1] = 255; rgba[i * 4 + 2] = 255;
    rgba[i * 4 + 3] = maskRaw.data[i * mc + (mc - 1)];
  }
  const masked = await sharp(mirror).ensureAlpha()
    .composite([{ input: await sharp(rgba, { raw: { width: mw, height: mh, channels: 4 } }).png().toBuffer(), blend: 'dest-in' }])
    .png().toBuffer();
  const repair = await sharp(base).composite([{ input: masked, left: 0, top: 0 }]).toBuffer();
  const maskGrey = await sharp('reference/shri-chakra-sparkle-mask.png').extractChannel('alpha').toColourspace('b-w').toBuffer();
  const gap = 10;
  const full = await sharp({ create: { width: BOX.w * 5 + 4 * gap, height: BOX.h, channels: 3, background: { r: 30, g: 30, b: 30 } } })
    .composite([
      { input: base, left: 0, top: 0 },
      { input: mirror, left: (BOX.w + gap), top: 0 },
      { input: maskGrey, left: 2 * (BOX.w + gap), top: 0 },
      { input: masked, left: 3 * (BOX.w + gap), top: 0 },
      { input: repair, left: 4 * (BOX.w + gap), top: 0 }
    ]).png();
  await full.resize((BOX.w * 5 + 4 * gap) * 6, BOX.h * 6, { kernel: 'nearest' }).toFile('reference/shri-5panel.png');
})();

const sharp = require('sharp');
(async () => {
  const box = { x: 736, y: 1000, w: 160, h: 200 };
  const ext = { left: box.x, top: box.y, width: box.w, height: box.h };
  const base = await sharp('reference/garuda.jpg').extract(ext).toBuffer();
  const mask = await sharp('reference/garuda-sparkle-mask.png').raw().toBuffer();
  const { data, info } = await sharp(base).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const out = Buffer.from(data);
  for (let i = 0, p = 0; p < mask.length; p++) {
    const a = mask[p] / 255 * 0.75;
    out[i] = Math.round(out[i] * (1 - a) + 255 * a);
    out[i + 1] = Math.round(out[i + 1] * (1 - a) + 0 * a);
    out[i + 2] = Math.round(out[i + 2] * (1 - a) + 0 * a);
    i += 3;
  }
  await sharp(out, { raw: { width: info.width, height: info.height, channels: 3 } })
    .resize(box.w * 6, box.h * 6, { kernel: 'nearest' }).png().toFile('reference/garuda-work/mask-overlay.png');
  console.log('ok');
})().catch(e => { console.error(e); process.exit(1); });

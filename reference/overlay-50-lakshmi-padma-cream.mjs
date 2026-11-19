// 50% overlay: render over reference warped by the Phase-2 transform.
import sharp from 'sharp';
const W = 1588, H = 2246, S = 1508 / 864, SW = Math.round(864 * S), SH = Math.round(1232 * S);
const ox = Math.round((W - SW) / 2), oy = Math.round((H - SH) / 2);
console.log('scale', S, 'offset', ox, oy);
const src = await sharp('reference/lakshmi-padma.jpg').resize(SW, SH, { kernel: 'lanczos3' }).toBuffer();
const refCanvas = await sharp({ create: { width: W, height: H, channels: 3, background: { r: 255, g: 255, b: 255 } } })
  .composite([{ input: src, left: ox, top: oy }]).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const rnd = await sharp('reference/lakshmi-padma-cream-max-en.jpg').resize(W, H, { kernel: 'lanczos3' }).removeAlpha().raw().toBuffer();
const out = Buffer.alloc(W * H * 3);
const a = refCanvas.data, b = rnd;
for (let i = 0; i < a.length; i++) out[i] = Math.round(a[i] * 0.5 + b[i] * 0.5);
await sharp(out, { raw: { width: W, height: H, channels: 3 } }).jpeg({ quality: 90 }).toFile('reference/lakshmi-padma-cream-overlay-50pct.jpg');
// 200px gallery card from the preview copy + greyscale readability check.
await sharp('public/frames/lakshmi-padma-cream.jpg').resize(200).jpeg({ quality: 85 }).toFile('reference/lakshmi-padma-cream-card-200.jpg');
await sharp('reference/lakshmi-padma-cream-max-en.jpg').greyscale().jpeg({ quality: 85 }).toFile('reference/lakshmi-padma-cream-max-en-grey.jpg');
const meta = await sharp('reference/lakshmi-padma-cream-card-200.jpg').metadata();
console.log('card', meta.width + 'x' + meta.height);

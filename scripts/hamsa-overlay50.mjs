import sharp from 'sharp';

const SRC = 'reference/saraswati-hamsa.jpg';
const SHOT = 'reference/hamsa-en-sample.png';
const OUT_REF = 'reference/hamsa-phase6-ref.png';
const OUT_OVERLAY = 'reference/hamsa-phase6-overlay.jpg';

// Phase 2 transform: art scaled by 1508/864 (1.7454), centred on 1588x2246 -> sheet scale /2 => 0.87268, offset (20, 23.75) CSS px
const s = 1508 / 864 / 2;
const offX = (1588 - 1508) / 2 / 2;
const offY = (2246 - 2151) / 2 / 2; // art height = round(1232*1.7454)=2151
console.log('scale', s, 'offset', offX, offY);
const meta = await sharp(SRC).metadata();
const rw = Math.round(meta.width * s);
const rh = Math.round(meta.height * s);
const refResized = await sharp(SRC).resize(rw, rh, { kernel: 'lanczos3' }).toBuffer();
await sharp({ create: { width: 794, height: 1123, channels: 3, background: { r: 255, g: 255, b: 255 } } })
  .composite([{ input: refResized, left: Math.round(offX), top: Math.round(offY) }])
  .png()
  .toFile(OUT_REF);
// 50% blend with the article screenshot
const ref = await sharp(OUT_REF).ensureAlpha().raw().toBuffer();
const W = 794, H = 1123;
const shot = await sharp(SHOT).resize(W, H).removeAlpha().raw().toBuffer();
const blend = Buffer.allocUnsafe(W * H * 3);
for (let i = 0; i < W * H * 3; i++) blend[i] = Math.round(shot[i] * 0.5 + ref[i] * 0.5);
await sharp(blend, { raw: { width: W, height: H, channels: 3 } }).jpeg({ quality: 88 }).toFile(OUT_OVERLAY);
console.log('overlay written');

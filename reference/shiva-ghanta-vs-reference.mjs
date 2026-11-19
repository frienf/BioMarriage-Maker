// Composite the rendered shiva-ghanta sample page at 50% over the reference
// mapped onto the A4 sheet via the Phase 2 transform (art scaled 1506/896,
// centred on the 1588x2246 print canvas => pure-white margins).
// reference/shiva-ghanta-vs-reference.png
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

const PW = 794, PH = 1123;
// reference 896x1200 -> print scale = 1506/896/2 = 0.84027 CSS px per ref px
const ART_W = 753, ART_H = 1009; // 1200*0.84027 = 1008.3 -> 1008 (use 753x1008)
const OFF_X = Math.round((PW - ART_W) / 2), OFF_Y = Math.round((PH - 1008) / 2);

const refMapped = await sharp('reference/shiva-ghanta.jpg')
  .resize(ART_W, 1008)
  .toBuffer();

const canvas = await sharp({ create: { width: PW, height: PH, channels: 3, background: '#ffffff' } })
  .composite([{ input: refMapped, left: OFF_X, top: OFF_Y }])
  .png()
  .toBuffer();

const rendered = await sharp('reference/shiva-ghanta-rendered.png')
  .ensureAlpha(0.5)
  .toBuffer();

await sharp(canvas)
  .composite([{ input: rendered, left: 0, top: 0 }])
  .png()
  .toFile('reference/shiva-ghanta-vs-reference.png');
console.log('vs-reference composite saved (art offset', OFF_X, OFF_Y + ')');

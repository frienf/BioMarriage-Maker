import sharp from 'sharp';

const A4 = 1588 / 864; // not used; print mapping uses 1508/864 scale + 40px margin
// source -> print: px = 40 + sx * (1508 / 864); py = 47.5 + sy * (1508 / 864)
const s2p = (sx, sy) => [Math.round(40 + sx * (1508 / 864)), Math.round(47.5 + sy * (1508 / 864))];

// BL corner of source (flop counterpart of the BR sparkle box 792,1156,48x50)
const blSrc = { left: 864 - 836, top: 1156, width: 44, height: 50 }; // approx mirror axis math unused; visualize src BL corner
await sharp('reference/saraswati-hamsa.jpg')
  .extract({ left: 0, top: 1150, width: 96, height: 82 })
  .resize(384, 328, { kernel: 'nearest' })
  .png()
  .toFile('reference/hamsa-src-bl.png');
await sharp('reference/saraswati-hamsa.jpg')
  .extract({ left: 768, top: 1150, width: 96, height: 82 })
  .resize(384, 328, { kernel: 'nearest' })
  .png()
  .toFile('reference/hamsa-src-br.png');
// Print BR corner after repair
const [px, py] = s2p(768, 1150);
await sharp('assets/frames/saraswati-hamsa.jpg')
  .extract({ left: px, top: py, width: 168, height: 143 })
  .resize(384, 328, { kernel: 'nearest' })
  .png()
  .toFile('reference/hamsa-br-after.png');
console.log('done');

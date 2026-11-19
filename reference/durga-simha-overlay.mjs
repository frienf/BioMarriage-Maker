import sharp from 'sharp';

// The render (deviceScaleFactor 2 => 1588 x 2246) over the prepared art (the
// print copy) at 50% opacity — checks alignment and collisions.
const base = await sharp('assets/frames/durga-simha.jpg').toBuffer();
const overlay = await sharp('reference/durga-simha-shots/max-en.png').ensureAlpha().toBuffer();

// Flatten the overlay onto a transparent layer, then composite at 50%.
const overlayMeta = await sharp(overlay).metadata();
const alpha = Buffer.alloc(overlayMeta.width * overlayMeta.height, 128);
const overlay50 = await sharp(overlay)
  .ensureAlpha()
  .joinChannel(await sharp(alpha, { raw: { width: overlayMeta.width, height: overlayMeta.height, channels: 1 } }).png().toBuffer())
  .png()
  .toBuffer();

const comp = await sharp(base).composite([{ input: overlay50, left: 0, top: 0 }]).png().toBuffer();
await sharp(comp).resize(794, 1123).toFile('reference/durga-simha-overlay-794.png');

// Full-size kept for zoom checks of the arch path vs the drawn rim.
await sharp(comp).resize(1588, 2246).png().toFile('reference/durga-simha-overlay-50pct.png');
console.log('wrote reference/durga-simha-overlay-50pct.png and -794.png');

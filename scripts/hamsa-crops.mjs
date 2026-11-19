import sharp from 'sharp';

// 1. BR corner sparkle zoom — source sparkle was at src x 788-836, y 1156-1206 -> print x 1415-1500, y 2065-2153
await sharp('assets/frames/saraswati-hamsa.jpg')
  .extract({ left: 1300, top: 1950, width: 288, height: 296 })
  .resize(576, 592)
  .png()
  .toFile('reference/hamsa-br-corner-400.png');

// 2. Gallery card at 200px
await sharp('public/frames/saraswati-hamsa.jpg').resize(200).png().toFile('reference/hamsa-card-200.png');

// 3. Greyscale max render
await sharp('reference/hamsa-en-max.png').greyscale().png().toFile('reference/hamsa-en-max-grey.png');

// 4. Fine-line crops at 200% (print copy)
await sharp('assets/frames/saraswati-hamsa.jpg')
  .extract({ left: 700, top: 100, width: 400, height: 400 })
  .resize(800, 800, { kernel: 'nearest' })
  .png()
  .toFile('reference/hamsa-fine-frame-200.png');
await sharp('assets/frames/saraswati-hamsa.jpg')
  .extract({ left: 600, top: 1250, width: 400, height: 400 })
  .resize(800, 800, { kernel: 'nearest' })
  .png()
  .toFile('reference/hamsa-fine-swan-200.png');
console.log('done');

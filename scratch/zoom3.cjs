const sharp = require('sharp');
(async () => {
  // crop the photo-opening zone from each aspect screenshot: from the fullPage
  // captures, find the opening roughly (it scales to the page width)
  for (const f of ['shri-max-en-portrait', 'shri-max-en-square', 'shri-max-en-landscape', 'shri-max-en']) {
    const img = sharp(`reference/${f}.png`);
    const m = await img.metadata();
    console.log(f, m.width + 'x' + m.height);
  }
})();

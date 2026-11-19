const sharp = require('sharp');
(async () => {
  await sharp('reference/shri-greenphoto.png').extract({ left: 455, top: 120, width: 330, height: 240 }).resize(330 * 5, 240 * 5, { kernel: 'nearest' }).png().toFile('reference/shri-seam-tl-5x.png');
  await sharp('reference/shri-greenphoto.png').extract({ left: 590, top: 260, width: 160, height: 140 }).resize(160 * 6, 140 * 6, { kernel: 'nearest' }).png().toFile('reference/shri-seam-tr-6x.png');
})();

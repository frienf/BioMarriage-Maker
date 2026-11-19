const sharp = require('sharp');
(async () => {
  await sharp('reference/shri-max-en.png').extract({ left: 90, top: 250, width: 400, height: 180 }).resize(1200, 540).toFile('reference/shri-inv-zoom.png');
  await sharp('reference/shri-max-en.png').extract({ left: 0, top: 690, width: 160, height: 120 }).resize(640, 480).toFile('reference/shri-blackdot-zoom.png');
})();

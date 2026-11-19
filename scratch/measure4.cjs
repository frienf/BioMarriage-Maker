const sharp = require('sharp');
(async () => {
  const { data, info } = await sharp('reference/shri-chakra.jpg').raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, C = info.channels;
  const lum = (x, y) => { const i = (y * W + x) * C; return 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]; };
  // inner edge = first x (from left) where 3 consecutive px are all > 220 (bright cream)
  const innerLeft = (y) => { for (let x = 20; x < W - 3; x++) { if (lum(x, y) > 220 && lum(x + 1, y) > 220 && lum(x + 2, y) > 220) return x; } return -1; };
  const innerRight = (y) => { for (let x = W - 21; x > 3; x--) { if (lum(x, y) > 220 && lum(x - 1, y) > 220 && lum(x - 2, y) > 220) return x; } return -1; };
  const innerTop = (x) => { for (let y = 20; y < H - 3; y++) { if (lum(x, y) > 220 && lum(x, y + 1) > 220 && lum(x, y + 2) > 220) return y; } return -1; };
  const innerBottom = (x) => { for (let y = H - 21; y > 3; y--) { if (lum(x, y) > 220 && lum(x, y - 1) > 220 && lum(x, y - 2) > 220) return y; } return -1; };
  console.log('scan y for inner left/right edge:');
  for (let y = 23; y < H; y += 25) console.log(`y=${y} innerL=${innerLeft(y)} innerR=${innerRight(y)}`);
  console.log('scan x for inner top/bottom edge:');
  for (let x = 21; x < W; x += 25) console.log(`x=${x} innerT=${innerTop(x)} innerB=${innerBottom(x)}`);
})();

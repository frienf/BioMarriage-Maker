const sharp = require('sharp');
(async () => {
  const { data, info } = await sharp('reference/shri-chakra.jpg').raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, C = info.channels;
  const lum = (x, y) => { const i = (y * W + x) * C; return 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]; };
  console.log('LEFT innerL fine (first x with 3 consecutive >200):');
  for (let y = 20; y <= 450; y += 10) {
    let v = -1;
    for (let x = 20; x < 500; x++) if (lum(x, y) > 200 && lum(x + 1, y) > 200 && lum(x + 2, y) > 200) { v = x; break; }
    console.log(`${y}=${v}`);
  }
  console.log('LEFT bottom:');
  for (let y = 800; y < H; y += 10) {
    let v = -1;
    for (let x = 20; x < 500; x++) if (lum(x, y) > 200 && lum(x + 1, y) > 200 && lum(x + 2, y) > 200) { v = x; break; }
    console.log(`${y}=${v}`);
  }
  console.log('RIGHT innerR fine (last x with 3 consecutive >200):');
  for (let y = 20; y <= 450; y += 10) {
    let v = -1;
    for (let x = W - 21; x > W - 500; x--) if (lum(x, y) > 200 && lum(x - 1, y) > 200 && lum(x - 2, y) > 200) { v = x; break; }
    console.log(`${y}=${v}`);
  }
  console.log('RIGHT bottom:');
  for (let y = 800; y < H; y += 10) {
    let v = -1;
    for (let x = W - 21; x > W - 500; x--) if (lum(x, y) > 200 && lum(x - 1, y) > 200 && lum(x - 2, y) > 200) { v = x; break; }
    console.log(`${y}=${v}`);
  }
  // TOP inner edge: last y (scanning down from 20) where lum<190, then require 20 bright px after
  console.log('TOP innerT fine:');
  for (let x = 20; x < W; x += 20) {
    let v = -1;
    for (let y = 20; y < 500; y++) { if (lum(x, y) < 190) v = y; }
    console.log(`${x}=${v}`);
  }
  console.log('BOTTOM innerB fine:');
  for (let x = 20; x < W; x += 20) {
    let v = -1;
    for (let y = H - 21; y > 700; y--) { if (lum(x, y) < 190) v = y; }
    console.log(`${x}=${v}`);
  }
})();

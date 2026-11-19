const sharp = require('sharp');
(async () => {
  const { data, info } = await sharp('assets/frames/garuda.jpg').removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height;
  const lum = (x, y) => { const i = (y * W + x) * 3; return (data[i] + data[i + 1] + data[i + 2]) / 3; };
  for (const T of [220, 230, 240]) {
    let maxL = 0, argYL = 0, minR = W, argYR = 0;
    for (let y = 300; y <= 1990; y++) {
      for (let x = 0; x <= 340; x++) if (lum(x, y) < T) { if (x > maxL) { maxL = x; argYL = y; } }
      for (let x = W - 1; x >= W - 340; x--) if (lum(x, y) < T) { if (x < minR) { minR = x; argYR = y; } }
    }
    console.log('T', T, 'left max tip x', maxL, 'at y', argYL, '| right min tip x', minR, 'at y', argYR);
  }
  // bottom vine tips above the rule: max reach upward at any x 200..1400, y 1800..1994
  for (const T of [220, 230, 240]) {
    let minY = H, argX = 0;
    for (let x = 200; x <= 1400; x++) for (let y = 1690; y <= 1994; y++) if (lum(x, y) < T) { if (y < minY) { minY = y; argX = x; } break; }
    console.log('T', T, 'topmost bottom-band art y', minY, 'at x', argX);
  }
})().catch(e => { console.error(e); process.exit(1); });

const sharp = require('sharp');
(async () => {
  const { data, info } = await sharp('assets/frames/garuda.jpg').removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height;
  const px = (x, y) => { const i = (y * W + x) * 3; return [data[i], data[i + 1], data[i + 2]]; };
  const isField = (r, g, b) => Math.abs(r - 253) < 9 && Math.abs(g - 250) < 9 && Math.abs(b - 241) < 9;
  // find lowest non-field pixel in the whole frame group columns x 560..1120, y 330..800
  let maxY = 0;
  for (let y = 700; y < 760; y++) {
    for (let x = 560; x <= 1120; x++) {
      const [r, g, b] = px(x, y);
      if (!isField(r, g, b)) { if (y > maxY) maxY = y; }
    }
  }
  console.log('lowest non-field y (tol 9):', maxY);
  for (let y = maxY - 12; y <= Math.min(maxY + 4, 759); y++) {
    let xs = [];
    for (let x = 560; x <= 1120; x++) { const [r, g, b] = px(x, y); if (!isField(r, g, b)) xs.push(x); }
    if (xs.length) console.log(y, 'span', Math.min(...xs), '..', Math.max(...xs), 'count', xs.length);
  }
  // scan x=834 rows 712..730 with values
  for (let y = 712; y <= 730; y++) console.log('834,' + y, px(834, y).join(','));
})().catch(e => { console.error(e); process.exit(1); });

const sharp = require('sharp');
(async () => {
  const { data, info } = await sharp('reference/shri-chakra.jpg').raw().toBuffer({ resolveWithObject: true });
  const W = info.width, C = info.channels;
  const lum = (x, y) => { const i = (y * W + x) * C; return 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]; };
  const prof = (y, x0, x1) => { const out = []; for (let x = x0; x <= x1; x++) out.push(`${x}:${lum(x, y) | 0}`); return out.join(' '); };
  console.log('row 125 (top):', prof(125, 590, 800));
  console.log('row 135:', prof(135, 590, 800));
  console.log('row 250:', prof(250, 560, 620));
  console.log('row 250 r:', prof(250, 745, 810));
  console.log('row 375:', prof(375, 590, 800));
  console.log('row 380:', prof(380, 590, 800));
  console.log('col 620 (top-left diag?):', (() => { const o = []; for (let y = 110; y <= 175; y++) o.push(`${y}:${lum(620, y) | 0}`); return o.join(' '); })());
  console.log('col 670 top:', (() => { const o = []; for (let y = 110; y <= 155; y++) o.push(`${y}:${lum(670, y) | 0}`); return o.join(' '); })());
  console.log('col 690 bottom:', (() => { const o = []; for (let y = 340; y <= 395; y++) o.push(`${y}:${lum(690, y) | 0}`); return o.join(' '); })());
})();

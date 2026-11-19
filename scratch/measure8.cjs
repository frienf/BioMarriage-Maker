const sharp = require('sharp');
(async () => {
  const { data, info } = await sharp('reference/shri-chakra.jpg').raw().toBuffer({ resolveWithObject: true });
  const W = info.width, C = info.channels;
  const lum = (x, y) => { const i = (y * W + x) * C; return 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]; };
  const col = (x, a, b) => { const o = []; for (let y = a; y < b; y++) if (lum(x, y) < 247) o.push(`${y}:${lum(x, y) | 0}`); console.log('col', x, '<247 runs:', o.join(' ')); };
  col(448, 240, 1150);
  col(230, 240, 1150);
  col(660, 240, 1150);
  const row = (y, a, b) => { const o = []; for (let x = a; x < b; x++) if (lum(x, y) < 247) o.push(`${x}:${lum(x, y) | 0}`); console.log('row', y, '<247 runs:', o.join(' ')); };
  row(640, 0, W);
  row(400, 0, W);
  row(900, 0, W);
  // darkest pixel in the text zone (whole field) - for contrast evaluation later
  let mn = 255, mnl = 'n/a';
  for (let y = 250; y < 1100; y++) for (let x = 40; x < 860; x++) { const l = lum(x, y); if (l < mn) { mn = l; mnl = `${x},${y}`; } }
  console.log('darkest pixel in field zone (excl border?):', mn.toFixed(1), mnl);
})();

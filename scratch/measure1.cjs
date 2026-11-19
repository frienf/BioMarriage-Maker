const sharp = require('sharp');
(async () => {
  const { data, info } = await sharp('reference/shri-chakra.jpg').raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, C = info.channels;
  const px = (x, y) => [data[(y * W + x) * C], data[(y * W + x) * C + 1], data[(y * W + x) * C + 2]];
  const lum = (x, y) => { const c = px(x, y); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
  const scan = (x, label) => { // vertical scan: first and last y where lum < 200
    let f = -1, l = -1;
    for (let y = 0; y < H; y++) { if (lum(x, y) < 200) { if (f < 0) f = y; l = y; } }
    console.log('vscan', label, 'x=', x, 'first<200', f, 'last<200', l);
  };
  const hscan = (y, label) => {
    let f = -1, l = -1;
    for (let x = 0; x < W; x++) { if (lum(x, y) < 200) { if (f < 0) f = x; l = x; } }
    console.log('hscan', label, 'y=', y, 'first<200', f, 'last<200', l);
  };
  for (const x of [25, 60, 100, 448, 830, 870]) scan(x, 'A');
  for (const y of [25, 60, 600, 1140, 1170]) hscan(y, 'B');
  // step edges of the cream field (dark border inner edge) on each side:
  // left side: for a set of rows, find first x where lum < 150 (border) vs cream
  const leftEdgeAt = (y) => { for (let x = 0; x < W; x++) if (lum(x, y) < 160) return x; return -1; };
  const rightEdgeAt = (y) => { for (let x = W - 1; x >= 0; x--) if (lum(x, y) < 160) return x; return -1; };
  const topEdgeAt = (x) => { for (let y = 0; y < H; y++) if (lum(x, y) < 160) return y; return -1; };
  const botEdgeAt = (x) => { for (let y = H - 1; y >= 0; y--) if (lum(x, y) < 160) return y; return -1; };
  for (const y of [100, 200, 300, 400, 600, 800, 1000, 1100, 1150]) console.log('ledge y', y, leftEdgeAt(y), 'redge', rightEdgeAt(y));
  for (const x of [100, 200, 300, 448, 600, 700, 850]) console.log('tedge x', x, topEdgeAt(x), 'bedge', botEdgeAt(x));
})();

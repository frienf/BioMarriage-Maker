const sharp = require('sharp');
(async () => {
  const { data, info } = await sharp('assets/frames/shri-chakra.jpg').raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, C = info.channels;
  const lum = (x, y) => { const i = (y * W + x) * C; return 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]; };
  // print <- source: p = 110 + (s - 23) * 1.756725 + 0.88
  const src2print = (s) => 110 + (s - 23) * 1.756725 + 0.88;
  console.log('mapping sanity: src23 ->', src2print(23), 'src1176 ->', src2print(1176));
  // topmost dark pixel of the bottom border at source columns
  for (const s of [140, 150, 160, 170, 180, 200, 220, 250, 260, 280, 300, 340, 345, 380, 450, 540, 560, 600, 660, 690, 706, 720, 750, 800]) {
    const x = Math.round(110 + (s - 23) * 1.756725) // wait this is wrong for x mapping
    ;
    const xp = Math.round(43 + (s - 21) * 1.756725);
    let top = H;
    for (let y = H - 1; y > H - 800; y--) { if (lum(xp, y) < 180) top = y; else if (y < H - 60 && top < H && lum(xp, y - 1) > 200) break; }
    // simpler: scan down from y=1700 to find LAST dark (topmost of the bottom border means smallest y with dark)
    let t = -1;
    for (let y = 1700; y < H; y++) if (lum(xp, y) < 190) { t = y; break; }
    console.log('src', s, 'printX', xp, 'topmost dark y', t, 'CSS', (t / 2).toFixed(1));
  }
  // mid-band inner edge (frame sides) at several y: leftmost dark x and rightmost dark x
  for (const y of [700, 900, 1100, 1300, 1500, 1700, 1900]) {
    let f = -1, l = -1;
    for (let x = 0; x < W; x++) { if (lum(x, y) < 190) { if (f < 0) f = x; l = x; } if (lum(x, y) > 235 && f >= 0) { /* keep last */ } }
    // left/right border outer edge:
    let lf = -1;
    for (let x = 0; x < 200; x++) if (lum(x, y) < 190) { lf = x; break; }
    let rf = -1;
    for (let x = W - 1; x > W - 200; x--) if (lum(x, y) < 190) { rf = x; break; }
    console.log('y', y, 'leftBorderStart', lf, 'rightBorderStart', rf, 'innerL-face approx', lf === -1 ? '?' : '');
  }
  // left inner face of border at mid-band: first bright run after the border
  const innerFace = (y) => { for (let x = 0; x < 400; x++) if (lum(x, y) > 225 && lum(x + 1, y) > 225 && lum(x + 2, y) > 225) return x; return -1; };
  const innerFaceR = (y) => { for (let x = W - 1; x > W - 400; x--) if (lum(x, y) > 225 && lum(x - 1, y) > 225 && lum(x - 2, y) > 225) return x; return -1; };
  for (const y of [700, 900, 1100, 1300, 1500, 1700, 1900]) console.log('y', y, 'innerL', innerFace(y), 'innerR', innerFaceR(y));
})();

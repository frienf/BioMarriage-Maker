const sharp = require('sharp');
(async () => {
  const BOX = { x: 795, y: 1100, w: 100, h: 92 };
  const AXIS = 1660;
  const CORE = { x0: 810, y0: 1112, x1: 870, y1: 1172 };
  const { data, info } = await sharp('reference/shri-chakra.jpg').raw().toBuffer({ resolveWithObject: true });
  const W = info.width, C = info.channels;
  const at = (x, y) => { const i = (y * W + x) * C; return [data[i], data[i + 1], data[i + 2]]; };
  const raw = new Uint8Array(BOX.w * BOX.h);
  for (let y = 0; y < BOX.h; y++) for (let x = 0; x < BOX.w; x++) {
    const ax = BOX.x + x, ay = BOX.y + y;
    const a = at(ax, ay), b = at(AXIS - ax, ay);
    const d = Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);
    if (d > 80) raw[y * BOX.w + x] = 255;
  }
  // keep components overlapping the star core window or bigger than 800px, then
  // drop the known-safe bottom off-art margin (y > (1176-1100))
  const seen = new Uint8Array(BOX.w * BOX.h);
  const keep = new Uint8Array(BOX.w * BOX.h);
  for (let y = 0; y < BOX.h; y++) for (let x = 0; x < BOX.w; x++) {
    const p = y * BOX.w + x;
    if (!raw[p] || seen[p]) continue;
    const stack = [p]; seen[p] = 1; const pxs = [];
    while (stack.length) {
      const q = stack.pop(); pxs.push(q);
      const qx = q % BOX.w, qy = (q / BOX.w) | 0;
      for (const [nx, ny] of [[qx + 1, qy], [qx - 1, qy], [qx, qy + 1], [qx, qy - 1]]) {
        if (nx < 0 || nx >= BOX.w || ny < 0 || ny >= BOX.h) continue;
        const np = ny * BOX.w + nx;
        if (raw[np] && !seen[np]) { seen[np] = 1; stack.push(np); }
      }
    }
    let hitsCore = false;
    for (const q of pxs) {
      const qx = BOX.x + (q % BOX.w), qy = BOX.y + ((q / BOX.w) | 0);
      if (qx >= CORE.x0 && qx <= CORE.x1 && qy >= CORE.y0 && qy <= CORE.y1) { hitsCore = true; break; }
    }
    if (hitsCore) for (const q of pxs) keep[q] = 255;
  }
  // dilate 4px and blur
  const R = 4;
  const dil = new Uint8Array(BOX.w * BOX.h);
  for (let y = 0; y < BOX.h; y++) for (let x = 0; x < BOX.w; x++) {
    outer: for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || nx >= BOX.w || ny < 0 || ny >= BOX.h) continue;
      if (keep[ny * BOX.w + nx]) { dil[y * BOX.w + x] = 255; break outer; }
    }
  }
  let k = 0; for (const v of dil) if (v) k++;
  console.log('mask px (pre-blur):', k, 'of', BOX.w * BOX.h);
  await sharp(dil, { raw: { width: BOX.w, height: BOX.h, channels: 1 } }).blur(1.5).png().toFile('reference/shri-chakra-sparkle-mask.png');
})();

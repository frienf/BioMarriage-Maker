const sharp = require('sharp');
(async () => {
  const BOX = { x: 790, y: 1100, w: 106, h: 92 };
  const AXIS = 896;
  // mask from |BR - flop(BL, axis=896)|
  const { data, info } = await sharp('reference/shri-chakra.jpg').raw().toBuffer({ resolveWithObject: true });
  const W = info.width, C = info.channels;
  const at = (x, y) => { const i = (y * W + x) * C; return [data[i], data[i + 1], data[i + 2]]; };
  const raw = new Uint8Array(BOX.w * BOX.h);
  for (let y = 0; y < BOX.h; y++) for (let x = 0; x < BOX.w; x++) {
    const ax = BOX.x + x, ay = BOX.y + y;
    const a = at(ax, ay), b = at(AXIS - ax, ay);
    const d = Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);
    if (d > 55) raw[y * BOX.w + x] = 255;
  }
  const seen = new Uint8Array(raw.length);
  const comps = [];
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
    comps.push(pxs);
  }
  comps.sort((a, b) => b.length - a.length);
  for (const c of comps.slice(0, 8)) {
    let minX = 1e9, maxX = 0, minY = 1e9, maxY = 0;
    for (const q of c) { const qx = q % BOX.w, qy = (q / BOX.w) | 0; if (qx < minX) minX = qx; if (qx > maxX) maxX = qx; if (qy < minY) minY = qy; if (qy > maxY) maxY = qy; }
    console.log('comp', c.length, 'bbox abs x', BOX.x + minX, BOX.x + maxX, 'y', BOX.y + minY, BOX.y + maxY);
  }
  const keep = new Uint8Array(raw.length);
  for (const c of comps) {
    let maxX = 0, minY = 1e9, maxY = 0, minX = 1e9;
    for (const q of c) { const qx = q % BOX.w, qy = (q / BOX.w) | 0; if (qx > maxX) maxX = qx; if (qy > maxY) maxY = qy; if (qy < minY) minY = qy; if (qx < minX) minX = qx; }
    // keep the star component(s): they live between the lotus and the border, away from box edges
    if (minX > 2 && maxX < BOX.w - 2 && minY > 2 && maxY < BOX.h - 2 && c.length > 100) for (const q of c) keep[q] = 255;
  }
  let k = 0; for (const v of keep) if (v) k++;
  console.log('star mask px:', k);
  // dilate 2px and feather
  const dil = new Uint8Array(raw.length);
  for (let y = 0; y < BOX.h; y++) for (let x = 0; x < BOX.w; x++) {
    outer: for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || nx >= BOX.w || ny < 0 || ny >= BOX.h) continue;
      if (keep[ny * BOX.w + nx]) { dil[y * BOX.w + x] = 255; break outer; }
    }
  }
  k = 0; for (const v of dil) if (v) k++;
  console.log('dilated px:', k);
  await sharp(dil, { raw: { width: BOX.w, height: BOX.h, channels: 1 } }).blur(1.2).png().toFile('reference/shri-chakra-sparkle-mask.png');
})();

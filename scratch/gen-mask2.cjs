const sharp = require('sharp');
(async () => {
  const BOX = { x: 795, y: 1100, w: 100, h: 92 };
  const AXIS = 1660; // mirror about x=830
  const { data, info } = await sharp('reference/shri-chakra.jpg').raw().toBuffer({ resolveWithObject: true });
  const W = info.width, C = info.channels;
  const at = (x, y) => { const i = (y * W + x) * C; return [data[i], data[i + 1], data[i + 2]]; };
  const diff = new Float32Array(BOX.w * BOX.h);
  for (let y = 0; y < BOX.h; y++) for (let x = 0; x < BOX.w; x++) {
    const ax = BOX.x + x, ay = BOX.y + y;
    const bx = AXIS - ax; // mirror position (absolute)
    const a = at(ax, ay), b = at(bx, ay);
    diff[y * BOX.w + x] = Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);
  }
  // mask: pixels differing strongly from the symmetric expectation; star pixels sit anywhere in the star bbox
  const raw = new Uint8Array(BOX.w * BOX.h);
  let mx = 0;
  for (let i = 0; i < diff.length; i++) if (diff[i] > mx) mx = diff[i];
  console.log('max diff', mx);
  for (let i = 0; i < diff.length; i++) if (diff[i] > 70) raw[i] = 255;
  // keep the component(s) near the star (union of pixels with diff>70)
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
    if (pxs.length > 20) for (const q of pxs) keep[q] = 255; // star arms are one component family
  }
  // dilate 4 and feather
  const R = 4;
  const dil = new Uint8Array(BOX.w * BOX.h);
  for (let y = 0; y < BOX.h; y++) for (let x = 0; x < BOX.w; x++) {
    outer: for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || nx >= BOX.w || ny < 0 || ny >= BOX.h) continue;
      if (keep[ny * BOX.w + nx]) { dil[y * BOX.w + x] = 255; break outer; }
    }
  }
  await sharp(dil, { raw: { width: BOX.w, height: BOX.h, channels: 1 } }).blur(1.5).png().toFile('reference/shri-chakra-sparkle-mask.png');
  // stats
  let k = 0; for (const v of dil) if (v) k++;
  console.log('mask px (pre-blur):', k, 'of', BOX.w * BOX.h);
})();

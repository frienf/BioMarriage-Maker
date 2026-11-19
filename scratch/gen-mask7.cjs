const sharp = require('sharp');
(async () => {
  // Final mask: union of
  //   A) flopDiff > 55, components overlapping the star core (x<872)
  //   B) local-mean flopDiff > 10 inside the star bbox (catches the faint star over bright petals)
  // then filled holes, dilated 1px, feathered.
  const BOX = { x: 795, y: 1100, w: 100, h: 92 };
  const FLOP = 895;
  const CORE = { x0: 795, y0: 1100, x1: 869, y1: 1175 };
  const { data, info } = await sharp('reference/shri-chakra.jpg').raw().toBuffer({ resolveWithObject: true });
  const W = info.width, C = info.channels;
  const at = (x, y) => { const i = (y * W + x) * C; return [data[i], data[i + 1], data[i + 2]]; };
  const diff = new Float32Array(BOX.w * BOX.h);
  for (let y = 0; y < BOX.h; y++) for (let x = 0; x < BOX.w; x++) {
    const ax = BOX.x + x, ay = BOX.y + y;
    const a = at(ax, ay), b = at(FLOP - ax, ay);
    diff[y * BOX.w + x] = Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);
  }
  // box blur radius 3
  const blur = new Float32Array(BOX.w * BOX.h);
  const R = 3;
  for (let y = 0; y < BOX.h; y++) for (let x = 0; x < BOX.w; x++) {
    let s = 0, n = 0;
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || nx >= BOX.w || ny < 0 || ny >= BOX.h) continue;
      s += diff[ny * BOX.w + nx]; n++;
    }
    blur[y * BOX.w + x] = s / n;
  }
  const raw = new Uint8Array(BOX.w * BOX.h);
  for (let i = 0; i < diff.length; i++) if (diff[i] > 55 || blur[i] > 10) raw[i] = 255;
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
    if (pxs.length < 20) continue;
    let hitsCore = false, maxX = 0;
    for (const q of pxs) {
      const qx = BOX.x + (q % BOX.w), qy = BOX.y + ((q / BOX.w) | 0);
      if (qx >= CORE.x0 && qx <= CORE.x1 && qy >= CORE.y0 && qy <= CORE.y1) hitsCore = true;
      if (qx > maxX) maxX = qx;
    }
    if (hitsCore && maxX < 872) for (const q of pxs) keep[q] = 255;
  }
  const reach = new Uint8Array(BOX.w * BOX.h);
  const stack = [];
  for (let x = 0; x < BOX.w; x++) { if (!keep[x]) { reach[x] = 1; stack.push(x); } const b = (BOX.h - 1) * BOX.w + x; if (!keep[b]) { reach[b] = 1; stack.push(b); } }
  for (let y = 0; y < BOX.h; y++) { const l = y * BOX.w; const r = l + BOX.w - 1; if (!keep[l]) { reach[l] = 1; stack.push(l); } if (!keep[r]) { reach[r] = 1; stack.push(r); } }
  while (stack.length) {
    const q = stack.pop();
    const qx = q % BOX.w, qy = (q / BOX.w) | 0;
    for (const [nx, ny] of [[qx + 1, qy], [qx - 1, qy], [qx, qy + 1], [qx, qy - 1]]) {
      if (nx < 0 || nx >= BOX.w || ny < 0 || ny >= BOX.h) continue;
      const np = ny * BOX.w + nx;
      if (keep[np] || reach[np]) continue;
      reach[np] = 1; stack.push(np);
    }
  }
  let filled = 0;
  for (let p = 0; p < BOX.w * BOX.h; p++) if (!keep[p] && !reach[p]) { keep[p] = 255; filled++; }
  console.log('holes filled:', filled);
  const dil = new Uint8Array(BOX.w * BOX.h);
  let k = 0;
  for (let y = 0; y < BOX.h; y++) for (let x = 0; x < BOX.w; x++) {
    outer: for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || nx >= BOX.w || ny < 0 || ny >= BOX.h) continue;
      if (keep[ny * BOX.w + nx]) { dil[y * BOX.w + x] = 255; k++; break outer; }
    }
  }
  console.log('mask px (pre-blur):', k, 'of', BOX.w * BOX.h);
  await sharp(dil, { raw: { width: BOX.w, height: BOX.h, channels: 1 } }).blur(1.0).png().toFile('reference/shri-chakra-sparkle-mask.png');
})();

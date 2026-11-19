const sharp = require('sharp');
(async () => {
  // Local-contrast star detector: star pixels are brighter than their local surround
  // (over navy) OR less saturated (over gold petals). No axis assumptions.
  const BOX = { x: 790, y: 1100, w: 106, h: 92 };
  const { data, info } = await sharp('reference/shri-chakra.jpg').raw().toBuffer({ resolveWithObject: true });
  const W = info.width, C = info.channels;
  const L = new Float32Array(BOX.w * BOX.h), S = new Float32Array(BOX.w * BOX.h);
  for (let y = 0; y < BOX.h; y++) for (let x = 0; x < BOX.w; x++) {
    const i = ((BOX.y + y) * W + BOX.x + x) * C;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    L[y * BOX.w + x] = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    S[y * BOX.w + x] = Math.max(r, g, b) - Math.min(r, g, b);
  }
  const blurOf = (A, R) => {
    const out = new Float32Array(A.length);
    for (let y = 0; y < BOX.h; y++) for (let x = 0; x < BOX.w; x++) {
      let s = 0, n = 0;
      for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || nx >= BOX.w || ny < 0 || ny >= BOX.h) continue;
        s += A[ny * BOX.w + nx]; n++;
      }
      out[y * BOX.w + x] = s / n;
    }
    return out;
  };
  const Lb = blurOf(L, 4), Sb = blurOf(S, 4);
  const raw = new Uint8Array(BOX.w * BOX.h);
  for (let i = 0; i < raw.length; i++) {
    if (L[i] - Lb[i] > 16 || Sb[i] - S[i] > 16) raw[i] = 255;
  }
  const seen = new Uint8Array(raw.length);
  const keep = new Uint8Array(raw.length);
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
    if (pxs.length < 25) continue;
    let maxX = 0, maxY = 0, minY = 1e9;
    for (const q of pxs) { const qx = q % BOX.w, qy = (q / BOX.w) | 0; if (qx > maxX) maxX = qx; if (qy > maxY) maxY = qy; if (qy < minY) minY = qy; }
    // keep only the star: not the right border line, not the bottom gold line band, not the lotus tips
    if (maxX < W - BOX.x - 3 && maxY < 88 && minY > 4) { for (const q of pxs) keep[q] = 255; }
  }
  // fill holes
  const reach = new Uint8Array(raw.length);
  const stack = [];
  for (let x = 0; x < BOX.w; x++) { const b = (BOX.h - 1) * BOX.w + x; if (!keep[x]) { reach[x] = 1; stack.push(x); } if (!keep[b]) { reach[b] = 1; stack.push(b); } }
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
  for (let p = 0; p < raw.length; p++) if (!keep[p] && !reach[p]) { keep[p] = 255; filled++; }
  let k = 0; for (const v of keep) if (v) k++;
  console.log('mask px:', k, 'holes filled:', filled);
  await sharp(keep, { raw: { width: BOX.w, height: BOX.h, channels: 1 } })
    .blur(1.5)
    .png()
    .toFile('reference/shri-chakra-sparkle-mask.png');
  console.log('written for BOX', JSON.stringify(BOX));
})();

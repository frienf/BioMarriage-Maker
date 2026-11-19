const sharp = require('sharp');
(async () => {
  const BW = 160, BH = 200;
  const box = { x: 736, y: 1000, w: BW, h: BH };
  const a = await sharp('reference/garuda.jpg').extract({ left: 0, top: box.y, width: box.w, height: box.h }).flop().raw().toBuffer({ resolveWithObject: true });
  const b = await sharp('reference/garuda.jpg').extract({ left: box.x, top: box.y, width: box.w, height: box.h }).raw().toBuffer({ resolveWithObject: true });
  const d = new Float32Array(BW * BH);
  for (let p = 0; p < BW * BH; p++) {
    const i = p * 3;
    d[p] = Math.abs(a.data[i] - b.data[i]) + Math.abs(a.data[i + 1] - b.data[i + 1]) + Math.abs(a.data[i + 2] - b.data[i + 2]);
  }
  const seen = new Uint8Array(BW * BH);
  const keep = new Uint8Array(BW * BH);
  for (let s = 0; s < BW * BH; s++) {
    if (seen[s] || d[s] <= 45) continue;
    const stack = [s]; seen[s] = 1; const pts = [];
    while (stack.length) {
      const p = stack.pop(); const x = p % BW, yy = (p / BW) | 0;
      pts.push(p);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = yy + dy;
        if (nx < 0 || ny < 0 || nx >= BW || ny >= BH) continue;
        const q = ny * BW + nx;
        if (!seen[q] && d[q] > 45) { seen[q] = 1; stack.push(q); }
      }
    }
    let minX = 999, maxX = -1, minY = 999, maxY = -1;
    for (const p of pts) { const x = p % BW, yy = (p / BW) | 0; if (x < minX) minX = x; if (x > maxX) maxX = x; if (yy < minY) minY = yy; if (yy > maxY) maxY = yy; }
    const gx = box.x + minX, gy = box.y + minY, gyMax = box.y + maxY;
    if (pts.length >= 30 && gx >= 790 && gx <= 885 && gy >= 1080 && gyMax <= 1200) for (const p of pts) keep[p] = 255;
  }
  let k = 0; for (const v of keep) k += v ? 1 : 0; console.log('keep px', k);
  // max-filter dilate, radius 2
  const dilA = new Uint8Array(BW * BH);
  for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) {
    let m = 0;
    for (let dy = -2; dy <= 2 && !m; dy++) for (let dx = -2; dx <= 2; dx++) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= BW || ny >= BH) continue;
      if (keep[ny * BW + nx]) { m = 255; break; }
    }
    dilA[y * BW + x] = m;
  }
  // two box-blur passes (approx gaussian, radius 3) for a feathered edge
  const blur = (src, w, h, r) => {
    const tmp = new Float32Array(w * h), out = new Float32Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let s = 0, n = 0;
      for (let dx = -r; dx <= r; dx++) { const nx = x + dx; if (nx < 0 || nx >= w) continue; s += src[y * w + nx]; n++; }
      tmp[y * w + x] = s / n;
    }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let s = 0, n = 0;
      for (let dy = -r; dy <= r; dy++) { const ny = y + dy; if (ny < 0 || ny >= h) continue; s += tmp[ny * w + x]; n++; }
      out[y * w + x] = s / n;
    }
    return out;
  };
  let f = new Float32Array(dilA);
  f = blur(f, BW, BH, 3); f = blur(f, BW, BH, 2);
  let mx = 0, nz = 0; for (const v of f) { if (v > mx) mx = v; if (v > 25) nz++; }
  console.log('feathered max', mx.toFixed(1), 'px>25', nz);
  const out = Buffer.alloc(BW * BH * 3);
  for (let i = 0; i < BW * BH; i++) {
    const v = Math.max(0, Math.min(255, Math.round((f[i] - 25) * (255 / Math.max(1, mx - 25)))));
    out[i * 3] = v; out[i * 3 + 1] = v; out[i * 3 + 2] = v;
  }
  await sharp(out, { raw: { width: BW, height: BH, channels: 3 } }).png().toFile('reference/garuda-sparkle-mask.png');
  console.log('wrote reference/garuda-sparkle-mask.png');
})().catch(e => { console.error(e); process.exit(1); });

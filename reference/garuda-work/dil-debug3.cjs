const sharp = require('sharp');
(async () => {
  const box = { x: 736, y: 1000, w: 160, h: 200 };
  const a = await sharp('reference/garuda.jpg').extract({ left: 0, top: box.y, width: box.w, height: box.h }).flop().raw().toBuffer();
  const b = await sharp('reference/garuda.jpg').extract({ left: box.x, top: box.y, width: box.w, height: box.h }).raw().toBuffer();
  const d = new Float32Array(box.w * box.h);
  for (let i = 0, p = 0; p < d.length; p++) {
    d[p] = Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]);
    i += 3;
  }
  const seen = new Uint8Array(d.length);
  const keep = new Uint8Array(d.length);
  for (let s = 0; s < d.length; s++) {
    if (seen[s] || d[s] <= 45) continue;
    const stack = [s]; seen[s] = 1; const pts = [];
    while (stack.length) {
      const p = stack.pop(); const x = p % box.w, yy = (p / box.w) | 0;
      pts.push(p);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = yy + dy;
        if (nx < 0 || ny < 0 || nx >= box.w || ny >= box.h) continue;
        const q = ny * box.w + nx;
        if (!seen[q] && d[q] > 45) { seen[q] = 1; stack.push(q); }
      }
    }
    let minX = 999, maxX = -1, minY = 999, maxY = -1;
    for (const p of pts) { const x = p % box.w, yy = (p / box.w) | 0; if (x < minX) minX = x; if (x > maxX) maxX = x; if (yy < minY) minY = yy; if (yy > maxY) maxY = yy; }
    const gx = box.x + minX, gy = box.y + minY, gyMax = box.y + maxY;
    const ok = pts.length >= 30 && gx >= 790 && gx <= 885 && gy >= 1080 && gyMax <= 1200;
    console.log('comp', pts.length, 'gx', gx, 'gy', gy, 'gyMax', gyMax, ok ? 'KEEP' : 'skip');
    if (ok) for (const p of pts) keep[p] = 255;
  }
  let k = 0; for (const v of keep) k += v ? 1 : 0; console.log('keep px', k);
  const dil = await sharp(Buffer.from(keep), { raw: { width: box.w, height: box.h, channels: 1 } }).blur(2).raw().toBuffer();
  let mx = 0; for (const v of dil) if (v > mx) mx = v; console.log('dil max', mx);
})().catch(e => { console.error(e); process.exit(1); });

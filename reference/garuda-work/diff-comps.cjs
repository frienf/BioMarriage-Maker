const sharp = require('sharp');
(async () => {
  const W = 896, H = 1200, TILE = 160, y = H - 160;
  const a = await sharp('reference/garuda.jpg').extract({ left: 0, top: y, width: TILE, height: TILE }).flop().raw().toBuffer();
  const b = await sharp('reference/garuda.jpg').extract({ left: W - TILE, top: y, width: TILE, height: TILE }).raw().toBuffer();
  const d = new Float32Array(TILE * TILE);
  for (let i = 0, p = 0; p < TILE * TILE; p++) {
    d[p] = Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]);
    i += 3;
  }
  // connected components of d > 60
  const seen = new Uint8Array(TILE * TILE);
  const comps = [];
  for (let s = 0; s < TILE * TILE; s++) {
    if (seen[s] || d[s] <= 60) continue;
    const stack = [s]; seen[s] = 1; const pts = [];
    while (stack.length) {
      const p = stack.pop(); const x = p % TILE, yy = (p / TILE) | 0;
      pts.push(p);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = yy + dy;
        if (nx < 0 || ny < 0 || nx >= TILE || ny >= TILE) continue;
        const q = ny * TILE + nx;
        if (!seen[q] && d[q] > 60) { seen[q] = 1; stack.push(q); }
      }
    }
    comps.push(pts);
  }
  comps.sort((p, q) => q.length - p.length);
  for (const c of comps.slice(0, 12)) {
    let minX = 999, maxX = -1, minY = 999, maxY = -1;
    for (const p of c) { const x = p % TILE, yy = (p / TILE) | 0; if (x < minX) minX = x; if (x > maxX) maxX = x; if (yy < minY) minY = yy; if (yy > maxY) maxY = yy; }
    console.log('comp size', String(c.length).padStart(4), 'local bbox x', minX, '..', maxX, ' y', minY, '..', maxY, ' global x', W - TILE + minX, '..', W - TILE + maxX, ' y', y + minY, '..', y + maxY);
  }
})().catch(e => { console.error(e); process.exit(1); });

const sharp = require('sharp');
(async () => {
  const W = 896, H = 1200;
  const box = { x: 736, y: 1000, w: 160, h: 200 };
  const a = await sharp('reference/garuda.jpg').extract({ left: 0, top: box.y, width: box.w, height: box.h }).flop().raw().toBuffer();
  const b = await sharp('reference/garuda.jpg').extract({ left: box.x, top: box.y, width: box.w, height: box.h }).raw().toBuffer();
  const d = new Float32Array(box.w * box.h);
  for (let i = 0, p = 0; p < d.length; p++) {
    d[p] = Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]);
    i += 3;
  }
  // component stats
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
    console.log('comp', pts.length, 'd>' + 45);
    if (pts.length >= 6) for (const p of pts) keep[p] = 255;
  }
  const dil = await sharp(Buffer.from(keep), { raw: { width: box.w, height: box.h, channels: 1 } }).blur(2).raw().toBuffer();
  const hist = new Map();
  for (const v of dil) hist.set(v, (hist.get(v) || 0) + 1);
  const keys = [...hist.keys()].sort((a, b) => a - b);
  console.log('dil min', keys[0], 'max', keys[keys.length - 1], 'distinct', keys.length);
  console.log('nonzero>' + 0, dil.filter(v => v > 0).length, '>40', dil.filter(v => v > 40).length, '>100', dil.filter(v => v > 100).length, '>200', dil.filter(v => v > 200).length);
})().catch(e => { console.error(e); process.exit(1); });

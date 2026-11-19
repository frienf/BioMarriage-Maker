const sharp = require('sharp');
(async () => {
  const W = 896, H = 1200;
  const box = { x: 736, y: 1000, w: 160, h: 200 };
  const axis = (bl /* mirrored source anchor */) => bl;
  const mix = axis(0);
  const a = await sharp('reference/garuda.jpg').extract({ left: mix, top: box.y, width: box.w, height: box.h }).flop().raw().toBuffer();
  const b = await sharp('reference/garuda.jpg').extract({ left: box.x, top: box.y, width: box.w, height: box.h }).raw().toBuffer();
  const d = new Float32Array(box.w * box.h);
  for (let i = 0, p = 0; p < d.length; p++) {
    d[p] = Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]);
    i += 3;
  }
  // connected components of d > 45
  const seen = new Uint8Array(d.length);
  const keep = new Uint8Array(d.length);
  let kept = 0;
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
    // Keep only the sparkle's own components: sizable pieces inside the star zone.
    let minX = 999, maxX = -1, minY = 999, maxY = -1;
    for (const p of pts) { const x = p % box.w, yy = (p / box.w) | 0; if (x < minX) minX = x; if (x > maxX) maxX = x; if (yy < minY) minY = yy; if (yy > maxY) maxY = yy; }
    const gx = box.x + minX, gy = box.y + minY, gyMax = box.y + maxY;
    if (pts.length >= 30 && gx >= 790 && gx <= 885 && gy >= 1080 && gyMax <= 1200) { kept += pts.length; for (const p of pts) keep[p] = 255; }
  }
  console.log('mask px kept:', kept, 'of', d.length);
  let mask = Buffer.from(keep);
  // dilate 2px then blur 1.5px, then threshold ramp so the background stays zero
  const dil = await sharp(mask, { raw: { width: box.w, height: box.h, channels: 1 } }).blur(2).raw().toBuffer();
  const out = Buffer.alloc(box.w * box.h);
  for (let i = 0; i < dil.length; i++) out[i] = Math.max(0, Math.min(255, Math.round((dil[i] - 25) * (255 / 180))));
  await sharp(out, { raw: { width: box.w, height: box.h, channels: 1 } }).blur(1.5).png().toFile('reference/garuda-sparkle-mask.png');
  console.log('wrote reference/garuda-sparkle-mask.png', box.w, 'x', box.h);
})().catch(e => { console.error(e); process.exit(1); });

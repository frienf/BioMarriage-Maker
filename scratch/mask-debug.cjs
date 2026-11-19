const sharp = require('sharp');
(async () => {
  const BOX = { x: 795, y: 1100, w: 100, h: 92 };
  const { data, info } = await sharp('reference/shri-chakra.jpg').raw().toBuffer({ resolveWithObject: true });
  const W = info.width, C = info.channels;
  const cand = new Uint8Array(W * info.height);
  let candCount = 0;
  for (let y = BOX.y; y < BOX.y + BOX.h; y++) for (let x = BOX.x; x < BOX.x + BOX.w; x++) {
    const i = (y * W + x) * C;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    if (mx - mn < 32 && mx < 235 && mx > 70) { cand[y * W + x] = 1; candCount++; }
  }
  console.log('candCount', candCount);
  const seen = new Uint8Array(W * info.height);
  const comps = [];
  for (let y = BOX.y; y < BOX.y + BOX.h; y++) for (let x = BOX.x; x < BOX.x + BOX.w; x++) {
    const p = y * W + x;
    if (!cand[p] || seen[p]) continue;
    const stack = [p]; seen[p] = 1; const pxs = [];
    while (stack.length) {
      const q = stack.pop(); pxs.push(q);
      const qx = q % W, qy = (q / W) | 0;
      for (const [nx, ny] of [[qx + 1, qy], [qx - 1, qy], [qx, qy + 1], [qx, qy - 1]]) {
        if (nx < BOX.x || nx >= BOX.x + BOX.w || ny < BOX.y || ny >= BOX.y + BOX.h) continue;
        const np = ny * W + nx;
        if (cand[np] && !seen[np]) { seen[np] = 1; stack.push(np); }
      }
    }
    comps.push(pxs.length);
  }
  comps.sort((a, b) => b - a);
  console.log('component sizes:', comps.join(','));
})();

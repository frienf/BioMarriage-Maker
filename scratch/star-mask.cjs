const sharp = require('sharp');
(async () => {
  const { data, info } = await sharp('reference/shri-chakra.jpg').raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, C = info.channels;
  const X0 = 800, Y0 = 1100, X1 = W, Y1 = H;
  const cand = new Uint8Array(W * H);
  for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) {
    const i = (y * W + x) * C;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    // greyish AND not near-white (margin) and not near-black (navy bg)
    if (mx - mn < 30 && mx < 232 && mx > 70) cand[y * W + x] = 1;
  }
  // connected components (4-neighbour)
  const seen = new Uint8Array(W * H);
  const comps = [];
  for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) {
    const p = y * W + x;
    if (!cand[p] || seen[p]) continue;
    const stack = [p]; seen[p] = 1; const px = [];
    while (stack.length) {
      const q = stack.pop(); px.push(q);
      const qx = q % W, qy = (q / W) | 0;
      for (const [nx, ny] of [[qx + 1, qy], [qx - 1, qy], [qx, qy + 1], [qx, qy - 1]]) {
        if (nx < X0 || nx >= X1 || ny < Y0 || ny >= Y1) continue;
        const np = ny * W + nx;
        if (cand[np] && !seen[np]) { seen[np] = 1; stack.push(np); }
      }
    }
    if (px.length > 30) {
      let minX = W, maxX = 0, minY = H, maxY = 0;
      for (const q of px) { const qx = q % W, qy = (q / W) | 0; if (qx < minX) minX = qx; if (qx > maxX) maxX = qx; if (qy < minY) minY = qy; if (qy > maxY) maxY = qy; }
      comps.push({ n: px.length, minX, minY, maxX, maxY });
    }
  }
  comps.sort((a, b) => b.n - a.n);
  console.log(comps.slice(0, 10));
})();

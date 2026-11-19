// Build reference/shri-chakra-sparkle-mask.png: the sparkle's silhouette (low-
// saturation grey core, connected component), dilated and feathered, as a PNG
// over the sparkle box. Mirrors the annapurna / balaji-murti mask flow.
// The star sits over the BR corner lotus: pasting the flopped BL corner
// through this mask replaces only the star, never the border art.
const sharp = require('sharp');
(async () => {
  const BOX = { x: 795, y: 1100, w: 100, h: 92 }; // covers star + a margin of identical art
  const { data, info } = await sharp('reference/shri-chakra.jpg').raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, C = info.channels;
  // candidate: greyish (low saturation), mid luminance, not near-white margin, not navy
  const cand = new Uint8Array(W * H);
  for (let y = BOX.y; y < BOX.y + BOX.h; y++) for (let x = BOX.x; x < BOX.x + BOX.w; x++) {
    const i = (y * W + x) * C;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    if (mx - mn < 32 && mx < 235 && mx > 70) cand[y * W + x] = 1;
  }
  // connected components, keep those overlapping the known star core (813..863, 1120..1167)
  const seen = new Uint8Array(W * H);
  const keep = new Uint8Array(W * H);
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
    let hit = false;
    for (const q of pxs) { const qx = q % W, qy = (q / W) | 0; if (qx >= 808 && qx <= 868 && qy >= 1112 && qy <= 1176) { hit = true; break; } }
    if (hit) for (const q of pxs) keep[q] = 255;
  }
  // mask for the box, dilated by 6px then blurred 1.5px
  const mask = Buffer.alloc(BOX.w * BOX.h);
  for (let y = 0; y < BOX.h; y++) for (let x = 0; x < BOX.w; x++) mask[y * BOX.w + x] = keep[(BOX.y + y) * W + BOX.x + x] ? 255 : 0;
  // dilate (max filter r=6) via 13x13 neighbourhood
  const dil = Buffer.alloc(BOX.w * BOX.h);
  const R = 6;
  for (let y = 0; y < BOX.h; y++) for (let x = 0; x < BOX.w; x++) {
    let m = 0;
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || nx >= BOX.w || ny < 0 || ny >= BOX.h) continue;
      if (mask[ny * BOX.w + nx] === 255) { m = 255; break; }
    }
    if (m) { dil[y * BOX.w + x] = 255; continue; }
  }
  // dilate again with a chequer pass for pointed rays, then blur via sharp
  await sharp(dil, { raw: { width: BOX.w, height: BOX.h, channels: 1 } })
    .blur(1.5)
    .png()
    .toFile('reference/shri-chakra-sparkle-mask.png');
  console.log('mask written', BOX.w + 'x' + BOX.h);
})();

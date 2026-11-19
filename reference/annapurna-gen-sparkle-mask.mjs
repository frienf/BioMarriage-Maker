/**
 * Regenerates reference/annapurna-sparkle-mask.png: a soft alpha mask of the
 * four-point generator sparkle in the bottom-right corner of
 * Design Template/image_3564d7eb.jpg (the corner's boxed-square motif).
 *
 * The sparkle is translucent; the corner art beneath is byte-identical to the
 * horizontally flopped bottom-left corner, so the mask picks exactly the
 * connected component that differs most between the two corners (the star).
 * Re-run this if the source art is ever replaced:
 *
 *   node reference/annapurna-gen-sparkle-mask.mjs
 *   npm run frames -- annapurna
 */
import sharp from 'sharp';

const AXIS = 895; // source width - 1 (mirror axis used by scripts/prepare-frames.ts)
const region = { left: 780, top: 1095, width: 112, height: 88 };
const src = 'Design Template/image_3564d7eb.jpg';
const W = region.width, H = region.height;

const br = await sharp(src).extract(region).raw().toBuffer();
const bl = await sharp(src)
  .extract({ left: AXIS - region.left - region.width + 1, top: region.top, width: region.width, height: region.height })
  .flop()
  .raw()
  .toBuffer();

const diff = new Uint16Array(W * H);
for (let i = 0; i < br.length; i += 3) {
  const p = i / 3;
  diff[p] = Math.abs(br[i] - bl[i]) + Math.abs(br[i + 1] - bl[i + 1]) + Math.abs(br[i + 2] - bl[i + 2]);
}

// One connected blob = the star; everything else (rope ovals, border edge)
// differs only in the 20-60 range of hand-drawn/JPEG noise and stays out.
const bin = Uint8Array.from(diff, (d) => (d > 45 ? 1 : 0));
const label = new Int32Array(W * H).fill(-1);
const sizes = [];
for (let s = 0; s < W * H; s++) {
  if (!bin[s] || label[s] !== -1) continue;
  const id = sizes.length;
  const queue = [s];
  label[s] = id;
  let size = 0;
  while (queue.length) {
    const p = queue.pop();
    size++;
    const x = p % W, y = (p / W) | 0;
    for (let dy = -1; dy <= 1; dy++)
      for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const np = ny * W + nx;
        if (bin[np] && label[np] === -1) { label[np] = id; queue.push(np); }
      }
  }
  sizes.push(size);
}
let best = 0;
for (let i = 1; i < sizes.length; i++) if (sizes[i] > sizes[best]) best = i;
const star = Uint8Array.from(label, (l) => (l === best ? 255 : 0));

// Grow 2px to swallow the anti-aliased fringe, then feather 1.5px.
const dil = Buffer.alloc(W * H);
for (let y = 0; y < H; y++)
  for (let x = 0; x < W; x++) {
    let v = 0;
    for (let dy = -2; dy <= 2 && !v; dy++)
      for (let dx = -2; dx <= 2; dx++) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        if (star[ny * W + nx]) { v = 255; break; }
      }
    dil[y * W + x] = v;
  }
await sharp(dil, { raw: { width: W, height: H, channels: 1 } }).blur(1.5).png().toFile('reference/annapurna-sparkle-mask.png');
console.log(`mask written: reference/annapurna-sparkle-mask.png (${best + 1} components labelled, star = ${sizes[best]} px)`);

import sharp from 'sharp';

const AXIS = 895;
const region = { left: 790, top: 1105, width: 106, height: 90 };
const br = await sharp('Design Template/image_3564d7eb.jpg').extract(region).raw().toBuffer();
const bl = await sharp('Design Template/image_3564d7eb.jpg')
  .extract({ left: AXIS - region.left - region.width + 1, top: region.top, width: region.width, height: region.height })
  .flop()
  .raw()
  .toBuffer();

const hist = new Map();
let mx = 0;
for (let i = 0; i < br.length; i += 3) {
  const d = Math.abs(br[i] - bl[i]) + Math.abs(br[i + 1] - bl[i + 1]) + Math.abs(br[i + 2] - bl[i + 2]);
  hist.set(d, (hist.get(d) ?? 0) + 1);
  if (d > mx) mx = d;
}
const keys = [...hist.keys()].sort((a, b) => a - b);
console.log('max diff', mx);
console.log('histogram (d: count):');
for (const k of keys) if (k > 20) console.log(k, hist.get(k));

// star mask = d > 60; bbox of mask
let x0 = 9999, x1 = 0, y0 = 9999, y1 = 0, cnt = 0;
const idx = (x, y) => (y * region.width + x) * 3;
for (let y = 0; y < region.height; y++)
  for (let x = 0; x < region.width; x++) {
    const i = idx(x, y);
    const d = Math.abs(br[i] - bl[i]) + Math.abs(br[i + 1] - bl[i + 1]) + Math.abs(br[i + 2] - bl[i + 2]);
    if (d > 60) { cnt++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  }
console.log('star mask bbox (region-relative)', x0, y0, x1, y1, 'count', cnt);
console.log('absolute source px', region.left + x0, region.top + y0, region.left + x1, region.top + y1);
// profile of d along rows/cols to see the star extent edges
for (const y of [y0, y0 + 1, Math.floor((y0 + y1) / 2), y1 - 1, y1]) {
  let row = '';
  for (let x = 0; x < region.width; x++) {
    const i = idx(x, y);
    const d = Math.abs(br[i] - bl[i]) + Math.abs(br[i + 1] - bl[i + 1]) + Math.abs(br[i + 2] - bl[i + 2]);
    row += d > 60 ? '#' : d > 30 ? '+' : '.';
  }
  console.log('y', y, row);
}

import sharp from 'sharp';

const { data, info } = await sharp('Design Template/image_d6a38b0.jpg').removeAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: w, height: h } = info;
const isCreamByte = (bi) => {
  const r = data[bi], g = data[bi + 1], b = data[bi + 2];
  return r > 225 && g > 215 && b > 175 && (r - b) < 75 && (g - b) < 55;
};

// Flood fill the oval opening interior from a seed. Reference oval approx source x 700-820, y 230-370.
const sx0 = 600, sx1 = 860, sy0 = 180, sy1 = 420;
const seedX = 740, seedY = 290;
const visited = new Uint8Array(w * h);
const q = [seedY * w + seedX];
visited[seedY * w + seedX] = 1;
let minX = w, minY = h, maxX = 0, maxY = 0;
for (let qi = 0; qi < q.length; qi++) {
  const idx = q[qi]; const x = idx % w, y = (idx - x) / w | 0;
  if (x < sx0 || x > sx1 || y < sy0 || y > sy1) continue;
  if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const nx = x + dx, ny = y + dy, nidx = ny * w + nx;
    if (nx >= sx0 && nx <= sx1 && ny >= sy0 && ny <= sy1 && !visited[nidx] && isCreamByte(nidx * 3)) {
      visited[nidx] = 1; q.push(nidx);
    }
  }
}
console.log('REF source oval interior: x', minX, '..', maxX, ' y', minY, '..', maxY, ' count', q.length);

// Transform to CSS sheet coordinates: CSS = source*scale - offset, scale=1506/896/2, offset=(20.5,57.25)
const scale = (1506 / 896) / 2;
const offX = 20.5, offY = 57.25;
const toCSS = (v, axis) => v * scale - (axis === 'x' ? offX : offY);
console.log('REF oval interior CSS: x', toCSS(minX, 'x').toFixed(2), '..', toCSS(maxX, 'x').toFixed(2));
console.log('REF oval interior CSS: y', toCSS(minY, 'y').toFixed(2), '..', toCSS(maxY, 'y').toFixed(2));
console.log('REF oval CSS w,h:', (toCSS(maxX, 'x') - toCSS(minX, 'x')).toFixed(2), (toCSS(maxY, 'y') - toCSS(minY, 'y')).toFixed(2));

// Print copy measured CSS oval interior: x 578.00..683.50, y 179.00..322.00
const print = { x0: 578.00, x1: 683.50, y0: 179.00, y1: 322.00 };
const ref = { x0: toCSS(minX, 'x'), x1: toCSS(maxX, 'x'), y0: toCSS(minY, 'y'), y1: toCSS(maxY, 'y') };
console.log('\nDIFF (print - ref) CSS:');
console.log('  left :', (print.x0 - ref.x0).toFixed(2));
console.log('  right:', (print.x1 - ref.x1).toFixed(2));
console.log('  top  :', (print.y0 - ref.y0).toFixed(2));
console.log('  bottom:', (print.y1 - ref.y1).toFixed(2));
const worst = Math.max(Math.abs(print.x0 - ref.x0), Math.abs(print.x1 - ref.x1), Math.abs(print.y0 - ref.y0), Math.abs(print.y1 - ref.y1));
console.log('  worst abs diff:', worst.toFixed(2), 'CSS px (tolerance 1.5)');

import sharp from 'sharp';

const { data, info } = await sharp('Design Template/image_d6a38b0.jpg').removeAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: w, height: h } = info;
const isCreamByte = (bi) => { const r = data[bi], g = data[bi + 1], b = data[bi + 2]; return r > 240 && g > 230 && b > 200 && (r - b) < 50; };
// Flood fill reference source oval interior. Print copy implies source oval x712-837/y281-451.
const sx0 = 600, sx1 = 900, sy0 = 200, sy1 = 500;
const seedX = 770, seedY = 360; // inside oval
const visited = new Uint8Array(w * h);
const q = [seedY * w + seedX]; visited[seedY * w + seedX] = 1;
let minX = w, minY = h, maxX = 0, maxY = 0;
for (let qi = 0; qi < q.length; qi++) {
  const idx = q[qi]; const x = idx % w, y = (idx - x) / w | 0;
  if (x < sx0 || x > sx1 || y < sy0 || y > sy1) continue;
  if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const nx = x + dx, ny = y + dy, nidx = ny * w + nx;
    if (nx >= sx0 && nx <= sx1 && ny >= sy0 && ny <= sy1 && !visited[nidx] && isCreamByte(nidx * 3)) { visited[nidx] = 1; q.push(nidx); }
  }
}
console.log('REF source oval interior (correct bounds): x', minX, '..', maxX, ' y', minY, '..', maxY, ' count', q.length);
const scale = (1506 / 896) / 2; const offX = 20.5, offY = 57.25;
const tc = (v, axis) => v * scale - (axis === 'x' ? offX : offY);
console.log('REF oval CSS: x', tc(minX, 'x').toFixed(2), '..', tc(maxX, 'x').toFixed(2), ' y', tc(minY, 'y').toFixed(2), '..', tc(maxY, 'y').toFixed(2));
console.log('Print copy oval CSS (authoritative): x 578.00..683.00, y 179.00..321.50');

import sharp from 'sharp';

const { data, info } = await sharp('assets/frames/saraswati-vidya.jpg').removeAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: w } = info;
// Classify: cream interior vs gold/dark rim vs white margin
const cls = (bi) => {
  const r = data[bi], g = data[bi + 1], b = data[bi + 2];
  if (r > 240 && g > 230 && b > 200 && (r - b) < 50) return 'C'; // cream interior
  if (r > 245 && g > 245 && b > 245) return 'W'; // white margin
  return 'G'; // gold/dark rim
};

// Horizontal scan through oval center: print y = 500 (CSS 250). x 1000..1480
console.log('=== y=500 print (CSS 250), x 1000..1480, 4px step ===');
let runStart = null, last = null;
for (let x = 1000; x <= 1480; x += 4) {
  const c = cls((500 * w + x) * 3);
  if (last === null) { last = c; runStart = x; }
  else if (c !== last) { console.log(last, runStart, '..', x - 4); last = c; runStart = x; }
}
console.log(last, runStart, '..', 1480);

// Vertical scan through oval center: print x = 1240 (CSS 620). y 240..660
console.log('\n=== x=1240 print (CSS 620), y 240..660, 4px step ===');
last = null; runStart = null;
for (let y = 240; y <= 660; y += 4) {
  const c = cls((y * w + 1240) * 3);
  if (last === null) { last = c; runStart = y; }
  else if (c !== last) { console.log(last, runStart, '..', y - 4); last = c; runStart = y; }
}
console.log(last, runStart, '..', 660);

// Find exact cream interior via flood from verified interior point (1240,500) which we know is cream
const isCreamByte = (bi) => { const r = data[bi], g = data[bi + 1], b = data[bi + 2]; return r > 240 && g > 230 && b > 200 && (r - b) < 50; };
const visited = new Uint8Array(w * info.height);
const q = [500 * w + 1240]; visited[500 * w + 1240] = 1;
let minX = w, minY = info.height, maxX = 0, maxY = 0;
for (let qi = 0; qi < q.length; qi++) {
  const idx = q[qi]; const x = idx % w, y = (idx - x) / w | 0;
  if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y;
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const nx = x + dx, ny = y + dy, nidx = ny * w + nx;
    if (nx >= 0 && nx < w && ny >= 0 && ny < info.height && !visited[nidx] && isCreamByte(nidx * 3)) { visited[nidx] = 1; q.push(nidx); }
  }
}
console.log('\n=== PRINT copy flood fill (whole image) ===');
console.log('cream interior print: x', minX, '..', maxX, ' y', minY, '..', maxY, ' count', q.length);
console.log('cream interior CSS: x', (minX / 2).toFixed(2), '..', (maxX / 2).toFixed(2), ' y', (minY / 2).toFixed(2), '..', (maxY / 2).toFixed(2));
console.log('CSS w,h:', ((maxX - minX) / 2).toFixed(2), ((maxY - minY) / 2).toFixed(2));

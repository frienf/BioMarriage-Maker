import sharp from 'sharp';

const file = 'assets/frames/saraswati-vidya.jpg';
const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: w, height: h } = info;
const PX = (y, x) => { const i = (y * w + x) * 3; return [data[i], data[i + 1], data[i + 2]]; };
// Strict drawn-pixel detector: warm gold/bronze or dark line. Excludes cream field and faint watermark.
const drawn = (bi) => {
  const r = data[bi], g = data[bi + 1], b = data[bi + 2];
  const s = r + g + b;
  return (r - b > 55) || (s < 420 && r > g && g > b);
};

// ---- Oval opening interior (already known; re-confirm via flood fill seed) ----
const isCreamByte = (bi) => {
  const r = data[bi], g = data[bi + 1], b = data[bi + 2];
  return r > 225 && g > 215 && b > 175 && (r - b) < 75 && (g - b) < 55;
};
const sx0 = 1000, sx1 = 1520, sy0 = 200, sy1 = 720;
const visited = new Uint8Array(w * h);
const q = [500 * w + 1240];
visited[500 * w + 1240] = 1;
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
console.log('OVAL interior print: x', minX, '..', maxX, ' y', minY, '..', maxY);
console.log('OVAL interior CSS:   x', (minX / 2).toFixed(2), '..', (maxX / 2).toFixed(2), ' y', (minY / 2).toFixed(2), '..', (maxY / 2).toFixed(2));
console.log('OVAL CSS w,h:', ((maxX - minX) / 2).toFixed(2), ((maxY - minY) / 2).toFixed(2));

// ---- Frame bottom reach (below slot bottom) ----
let maxYBelow = 0;
for (let x = 1156; x <= 1367; x += 2) {
  for (let y = 644; y <= 800; y++) {
    if (drawn((y * w + x) * 3) && y > maxYBelow) maxYBelow = y;
  }
}
console.log('FRAME bottom print y:', maxYBelow, 'CSS', (maxYBelow / 2).toFixed(2), 'reach below slot-bottom 644:', ((maxYBelow - 644) / 2).toFixed(2), 'CSS');

// ---- Left veena border rightmost intrusion into text zone ----
let maxLX = 0;
for (let y = 738; y <= 2200; y += 3) {
  for (let x = 20; x <= 260; x += 2) {
    if (drawn((y * w + x) * 3) && x > maxLX) maxLX = x;
  }
}
console.log('LEFT border rightmost print x:', maxLX, 'CSS', (maxLX / 2).toFixed(2), '=> text.left >=', ((maxLX / 2) + 8).toFixed(2));

// ---- Right page border leftmost intrusion into text zone (below oval) ----
let minRX = w;
for (let y = 738; y <= 2200; y += 3) {
  for (let x = 1250; x <= 1588; x += 2) {
    if (drawn((y * w + x) * 3) && x < minRX) minRX = x;
  }
}
console.log('RIGHT border leftmost print x:', minRX, 'CSS', (minRX / 2).toFixed(2), '=> text.right >=', (794 - (minRX / 2) + 8).toFixed(2));

// ---- Bottom page border topmost intrusion ----
let minBY = h;
for (let x = 200; x <= 1400; x += 3) {
  for (let y = 1950; y <= 2246; y += 2) {
    if (drawn((y * w + x) * 3) && y < minBY) minBY = y;
  }
}
console.log('BOTTOM border topmost print y:', minBY, 'CSS', (minBY / 2).toFixed(2), '=> text.bottom >=', (1123 - (minBY / 2) + 8).toFixed(2));

// ---- Emblem lowest painted pixel (top group veena/books/lotus) ----
// region print x 560..1120 (CSS 280..560), y 100..500 (CSS 50..250) -> find max-y drawn that is the emblem (gold), not watermark
let emblemMaxY = 0;
for (let y = 100; y <= 520; y++) {
  for (let x = 560; x <= 1120; x += 2) {
    const [r, g, b] = PX(y, x);
    const drawnEmblem = (r - b > 55) && r > 180; // saturated gold of emblem
    if (drawnEmblem && y > emblemMaxY) emblemMaxY = y;
  }
}
console.log('EMBLEM lowest gold print y:', emblemMaxY, 'CSS', (emblemMaxY / 2).toFixed(2));

import sharp from 'sharp';

const file = 'assets/frames/saraswati-vidya.jpg';
const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: w } = info;
const drawn = (bi) => {
  const r = data[bi], g = data[bi + 1], b = data[bi + 2];
  const s = r + g + b;
  return (r - b > 55) || (s < 420 && r > g && g > b);
};

// Horizontal scan across full width at given print y, listing drawn x runs
function scanLine(y, x0 = 0, x1 = w - 1) {
  const runs = [];
  let inRun = false, start = 0;
  for (let x = x0; x <= x1; x++) {
    const d = drawn((y * w + x) * 3);
    if (d && !inRun) { inRun = true; start = x; }
    if (!d && inRun) { inRun = false; runs.push([start, x - 1]); }
  }
  if (inRun) runs.push([start, x1]);
  return runs;
}

// Left page border rightmost edge: scan text zone y, region x 20..450 print, find max-x drawn (true edge, not region cap)
let maxLX = 0, maxLXAt = 0;
for (let y = 738; y <= 2200; y += 4) {
  for (let x = 20; x <= 450; x += 2) {
    if (drawn((y * w + x) * 3) && x > maxLX) { maxLX = x; maxLXAt = y; }
  }
}
console.log('LEFT border rightmost print x:', maxLX, 'CSS', (maxLX / 2).toFixed(2), 'at y', maxLXAt, '=> text.left >=', ((maxLX / 2) + 8).toFixed(2));

// Right page border leftmost edge: scan text zone y, region x 1300..1588 print, find min-x drawn
let minRX = w, minRXAt = 0;
for (let y = 738; y <= 2200; y += 4) {
  for (let x = 1300; x <= 1588; x += 2) {
    if (drawn((y * w + x) * 3) && x < minRX) { minRX = x; minRXAt = y; }
  }
}
console.log('RIGHT border leftmost print x:', minRX, 'CSS', (minRX / 2).toFixed(2), 'at y', minRXAt, '=> text.right >=', (794 - (minRX / 2) + 8).toFixed(2));

// Bottom border topmost edge: scan x 200..1400 print, y 1950..2246, find min-y drawn
let minBY = info.height, minBYAt = 0;
for (let x = 200; x <= 1400; x += 3) {
  for (let y = 1950; y <= 2246; y += 2) {
    if (drawn((y * w + x) * 3) && y < minBY) { minBY = y; minBYAt = x; }
  }
}
console.log('BOTTOM border topmost print y:', minBY, 'CSS', (minBY / 2).toFixed(2), 'at x', minBYAt, '=> text.bottom >=', (1123 - (minBY / 2) + 8).toFixed(2));

// Show full-width drawn runs at representative text-zone heights to see both borders + any flourishes
for (const y of [1000, 1400, 1800]) {
  const runs = scanLine(y);
  const css = runs.map(([a, b]) => a / 2 + '..' + b / 2).join(' | ');
  console.log('y print', y, '(CSS', y / 2 + '): drawn x(CSS):', css);
}
// Left border region detail near its right edge
for (const y of [1400, 1800]) {
  const runs = scanLine(y, 20, 450);
  console.log('y print', y, 'left-border zone runs(CSS):', runs.map(([a, b]) => a / 2 + '..' + b / 2).join(' | '));
}
// Right border region detail
for (const y of [1400, 1800]) {
  const runs = scanLine(y, 1250, 1588);
  console.log('y print', y, 'right-border zone runs(CSS):', runs.map(([a, b]) => a / 2 + '..' + b / 2).join(' | '));
}

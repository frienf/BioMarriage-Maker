import sharp from 'sharp';

const { data, info } = await sharp('assets/frames/saraswati-vidya.jpg').removeAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: w } = info;
const drawn = (bi) => { const r = data[bi], g = data[bi + 1], b = data[bi + 2]; const s = r + g + b; return (r - b > 55) || (s < 420 && r > g && g > b); };

// Text zone: y 738..2200 print (below oval frame bottom 699). Scan FULL width for drawn pixels.
// LEFT side: find max-x drawn for x in [0, 500] print across text-zone y.
let maxLX = 0, maxLXy = 0;
for (let y = 738; y <= 2200; y += 3) {
  for (let x = 0; x <= 520; x += 2) {
    if (drawn((y * w + x) * 3) && x > maxLX) { maxLX = x; maxLXy = y; }
  }
}
console.log('LEFT border rightmost intrusion print x:', maxLX, 'CSS', (maxLX / 2).toFixed(2), 'at y', maxLXy);
console.log('=> text.left must be >=', ((maxLX / 2) + 8).toFixed(2));

// RIGHT side: find min-x drawn for x in [700, 1588] print across text-zone y.
let minRX = w, minRXy = 0;
for (let y = 738; y <= 2200; y += 3) {
  for (let x = 700; x <= 1588; x += 2) {
    if (drawn((y * w + x) * 3) && x < minRX) { minRX = x; minRXy = y; }
  }
}
console.log('RIGHT border leftmost intrusion print x:', minRX, 'CSS', (minRX / 2).toFixed(2), 'at y', minRXy);
console.log('=> text.right must be >=', (794 - (minRX / 2) + 8).toFixed(2));

// Also check within the oval frame's vertical span but left of oval: x 0..1156 print, y 160..699 print — any border reaching toward centre?
let maxMid = 0;
for (let y = 160; y <= 699; y += 3) {
  for (let x = 0; x <= 1156; x += 2) {
    if (drawn((y * w + x) * 3) && x > maxMid) maxMid = x;
  }
}
console.log('Above-text zone (y160-699), left of oval (x0-1156): rightmost drawn print x', maxMid, 'CSS', (maxMid / 2).toFixed(2));

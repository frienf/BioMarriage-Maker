import sharp from 'sharp';

const { data, info } = await sharp('assets/frames/saraswati-vidya.jpg').removeAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: w } = info;
const drawn = (bi) => { const r = data[bi], g = data[bi + 1], b = data[bi + 2]; const s = r + g + b; return (r - b > 55) || (s < 420 && r > g && g > b); };

// Full clean range: y 738..1980 print (below oval frame 699, above bottom border ~2002).
let maxLX = 0, minRX = w;
for (let y = 738; y <= 1980; y += 2) {
  for (let x = 0; x <= 640; x += 2) {
    if (drawn((y * w + x) * 3) && x > maxLX) maxLX = x;
  }
  for (let x = 690; x <= 1588; x += 2) {
    if (drawn((y * w + x) * 3) && x < minRX) minRX = x;
  }
}
console.log('LEFT border rightmost (y738-1980) print x:', maxLX, 'CSS', (maxLX / 2).toFixed(2), '=> text.left >=', ((maxLX / 2) + 8).toFixed(2));
console.log('RIGHT border leftmost (y738-1980) print x:', minRX, 'CSS', (minRX / 2).toFixed(2), '=> text.right >=', (794 - (minRX / 2) + 8).toFixed(2));

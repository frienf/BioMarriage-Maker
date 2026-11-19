import sharp from 'sharp';

const { data, info } = await sharp('assets/frames/saraswati-vidya.jpg').removeAlpha().raw().toBuffer({ resolveWithObject: true });
const { width: w } = info;
const drawn = (bi) => { const r = data[bi], g = data[bi + 1], b = data[bi + 2]; const s = r + g + b; return (r - b > 55) || (s < 420 && r > g && g > b); };

// Clean middle band: y 800..1900 print (below oval frame 699, above bottom border 2002).
// LEFT: rightmost drawn x in [0, 600] print.
let maxLX = 0;
for (let y = 800; y <= 1900; y += 2) {
  for (let x = 0; x <= 600; x += 2) {
    if (drawn((y * w + x) * 3) && x > maxLX) maxLX = x;
  }
}
console.log('LEFT border rightmost in clean band print x:', maxLX, 'CSS', (maxLX / 2).toFixed(2), '=> text.left >=', ((maxLX / 2) + 8).toFixed(2));

// RIGHT: leftmost drawn x in [700, 1588] print.
let minRX = w;
for (let y = 800; y <= 1900; y += 2) {
  for (let x = 700; x <= 1588; x += 2) {
    if (drawn((y * w + x) * 3) && x < minRX) minRX = x;
  }
}
console.log('RIGHT border leftmost in clean band print x:', minRX, 'CSS', (minRX / 2).toFixed(2), '=> text.right >=', (794 - (minRX / 2) + 8).toFixed(2));

// Also the LEFT veena border in the header zone y160-699 (left of oval x0-1156): rightmost drawn
let maxHdr = 0;
for (let y = 160; y <= 699; y += 2) {
  for (let x = 0; x <= 1156; x += 2) {
    if (drawn((y * w + x) * 3) && x > maxHdr) maxHdr = x;
  }
}
console.log('Header zone left of oval: rightmost drawn print x', maxHdr, 'CSS', (maxHdr / 2).toFixed(2));

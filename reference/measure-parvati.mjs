import sharp from 'sharp';

const img = sharp('assets/frames/parvati.jpg');
const {data, info} = await img.removeAlpha().raw().toBuffer({resolveWithObject: true});
const W = info.width, H = info.height;
const isWhite = (r, g, b) => r > 245 && g > 245 && b > 245;

// 1. Outermost non-white pixels on each side
let leftEdge = W, rightEdge = 0, topEdge = H, bottomEdge = 0;
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 3;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    if (!isWhite(r, g, b)) {
      if (x < leftEdge) leftEdge = x;
      if (x > rightEdge) rightEdge = x;
      if (y < topEdge) topEdge = y;
      if (y > bottomEdge) bottomEdge = y;
    }
  }
}
console.log('=== OUTERMOST NON-WHITE PIXELS (print px) ===');
console.log('Left edge:', leftEdge, '->', (leftEdge / 1588 * 794).toFixed(2), 'CSS px from left');
console.log('Right edge:', rightEdge, '->', ((W - 1 - rightEdge) / 1588 * 794).toFixed(2), 'CSS px from right');
console.log('Top edge:', topEdge, '->', (topEdge / 2246 * 1123).toFixed(2), 'CSS px from top');
console.log('Bottom edge:', bottomEdge, '->', ((H - 1 - bottomEdge) / 2246 * 1123).toFixed(2), 'CSS px from bottom');

// 2. Sample cream field
console.log('\n=== CREAM FIELD SAMPLES ===');
const hex = (i) => '#' + [data[i], data[i + 1], data[i + 2]].map(v => v.toString(16).padStart(2, '0')).join('');
const points = [[300, 500], [500, 600], [300, 900], [600, 900], [400, 300], [700, 500]];
for (const [x, y] of points) {
  const i = (y * W + x) * 3;
  console.log(`(${x},${y}): ${hex(i)}`);
}

// 3. Find gold border - scan top border strip for gold-colored pixels
console.log('\n=== GOLD PIXELS IN TOP BORDER STRIP ===');
let goldCount = 0, goldSumR = 0, goldSumG = 0, goldSumB = 0;
let goldRows = [];
for (let y = 30; y < 90; y++) {
  let rowGold = 0;
  for (let x = 40; x < W - 40; x++) {
    const i = (y * W + x) * 3;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    if (r > 150 && g > 100 && g < 190 && b < 130 && r > g + 20) {
      goldCount++; rowGold++;
      goldSumR += r; goldSumG += g; goldSumB += b;
    }
  }
  if (rowGold > 0) goldRows.push({y, count: rowGold});
}
if (goldCount > 0) {
  console.log('Top strip gold avg: #', [Math.round(goldSumR / goldCount), Math.round(goldSumG / goldCount), Math.round(goldSumB / goldCount)].map(v => v.toString(16).padStart(2, '0')).join(''), 'count:', goldCount);
  console.log('Rows with gold pixels:', goldRows.map(r => r.y).join(', '));
}

// 4. Find maroon/dark rule pixels (high R, low G, low B)
console.log('\n=== MAROON/DARK RULE PIXELS ===');
let maroonCount = 0, maroonSumR = 0, maroonSumG = 0, maroonSumB = 0;
let maroonRows = [];
for (let y = 40; y < 100; y++) {
  let rowMaroon = 0;
  for (let x = 40; x < W - 40; x++) {
    const i = (y * W + x) * 3;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    if (r > 100 && r < 200 && g < 80 && b < 80 && r > g + 40) {
      maroonCount++; rowMaroon++;
      maroonSumR += r; maroonSumG += g; maroonSumB += b;
    }
  }
  if (rowMaroon > 0) maroonRows.push({y, count: rowMaroon});
}
if (maroonCount > 0) {
  console.log('Maroon avg: #', [Math.round(maroonSumR / maroonCount), Math.round(maroonSumG / maroonCount), Math.round(maroonSumB / maroonCount)].map(v => v.toString(16).padStart(2, '0')).join(''), 'count:', maroonCount);
  console.log('Rows with maroon pixels:', maroonRows.map(r => r.y).join(', '));
} else {
  console.log('No maroon pixels found in top strip - scanning wider area...');
  // Scan the area just inside the border
  for (let y = 50; y < 150; y++) {
    let rowMaroon = 0;
    for (let x = 50; x < W - 50; x++) {
      const i = (y * W + x) * 3;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      if (r > 80 && r < 180 && g < 70 && b < 70 && r > g + 30) {
        maroonCount++; rowMaroon++;
        maroonSumR += r; maroonSumG += g; maroonSumB += b;
      }
    }
    if (rowMaroon > 0) maroonRows.push({y, count: rowMaroon});
  }
  if (maroonCount > 0) {
    console.log('Maroon avg (wider): #', [Math.round(maroonSumR / maroonCount), Math.round(maroonSumG / maroonCount), Math.round(maroonSumB / maroonCount)].map(v => v.toString(16).padStart(2, '0')).join(''), 'count:', maroonCount);
    console.log('Rows with maroon pixels:', maroonRows.map(r => r.y).join(', '));
  }
}

// 5. Find oval opening in top-right
console.log('\n=== OVAL OPENING DETECTION (top-right area) ===');
// The oval frame is at top right. Find white region bounded by gold rim.
// Source oval approx: x 620-800, y 110-310 -> print: scale 1506/896, offset 41,114
// x: 41 + 620*1.6808 = 1083 to 41 + 800*1.6808 = 1386
// y: 114 + 110*1.6808 = 301 to 114 + 310*1.6808 = 635
let ovalLeft = 0, ovalRight = 0, ovalTop = 0, ovalBottom = 0;
let ovalFound = false;
for (let y = 250; y < 700; y++) {
  let whiteRun = 0, runStart = 0;
  for (let x = 1000; x < 1450; x++) {
    const i = (y * W + x) * 3;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    if (isWhite(r, g, b)) {
      if (whiteRun === 0) runStart = x;
      whiteRun++;
    } else {
      if (whiteRun > 30) {
        // Found a white run - could be inside the oval
        if (!ovalFound || y < ovalTop) { ovalTop = y; ovalFound = true; }
        if (y > ovalBottom) ovalBottom = y;
        if (!ovalLeft || runStart < ovalLeft) ovalLeft = runStart;
        if (runStart + whiteRun > ovalRight) ovalRight = runStart + whiteRun;
      }
      whiteRun = 0;
    }
  }
}
if (ovalFound) {
  console.log('Oval opening approx: x', ovalLeft, '-', ovalRight, 'y', ovalTop, '-', ovalBottom);
  console.log('Oval CSS: x', (ovalLeft / 1588 * 794).toFixed(1), 'y', (ovalTop / 2246 * 1123).toFixed(1), 'w', ((ovalRight - ovalLeft) / 1588 * 794).toFixed(1), 'h', ((ovalBottom - ovalTop) / 2246 * 1123).toFixed(1));
} else {
  console.log('Oval opening not detected with simple scan');
}

// 6. Check for softness - gradient magnitude in Parvati figure area
console.log('\n=== SHARPNESS CHECK (Parvati figure area) ===');
const figW = 300, figH = 200;
let gradSum = 0, gradCount = 0;
for (let y = 150; y < 150 + figH - 1; y++) {
  for (let x = 500; x < 500 + figW - 1; x++) {
    const i = (y * W + x) * 3;
    const gx = Math.abs(data[i] - data[(y * W + (x + 1)) * 3]) +
               Math.abs(data[i + 1] - data[(y * W + (x + 1)) * 3 + 1]) +
               Math.abs(data[i + 2] - data[(y * W + (x + 1)) * 3 + 2]);
    const gy = Math.abs(data[i] - data[((y + 1) * W + x) * 3]) +
               Math.abs(data[i + 1] - data[((y + 1) * W + x) * 3 + 1]) +
               Math.abs(data[i + 2] - data[((y + 1) * W + x) * 3 + 2]);
    gradSum += Math.sqrt(gx * gx + gy * gy);
    gradCount++;
  }
}
console.log('Average gradient magnitude (Parvati figure area):', (gradSum / gradCount).toFixed(2));

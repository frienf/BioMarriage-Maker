import sharp from 'sharp';

const img = sharp('assets/frames/parvati.jpg');
const {data, info} = await img.removeAlpha().raw().toBuffer({resolveWithObject: true});
const W = info.width, H = info.height;
const isWhite = (r, g, b) => r > 245 && g > 245 && b > 245;
const hex = (i) => '#' + [data[i], data[i + 1], data[i + 2]].map(v => v.toString(16).padStart(2, '0')).join('');

// ---- Find gold pixels (golden line art) ----
// Gold: R high, G medium, B lower, R > B significantly
console.log('=== GOLD PIXEL DETECTION ===');
let goldRows = new Map();
for (let y = 40; y < 300; y++) {
  for (let x = 40; x < W - 40; x++) {
    const i = (y * W + x) * 3;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    if (r > 140 && g > 100 && b < 150 && r > b + 50 && g > b + 20) {
      if (!goldRows.has(y)) goldRows.set(y, 0);
      goldRows.set(y, goldRows.get(y) + 1);
    }
  }
}
const goldYs = [...goldRows.entries()].filter(([, c]) => c > 5).map(([y]) => y);
if (goldYs.length > 0) {
  console.log('Gold pixel rows (top area):', goldYs.slice(0, 30).join(', '));
  console.log('First gold row:', goldYs[0], 'Last gold row:', goldYs[goldYs.length - 1]);
}

// Sample gold color at a known gold pixel
for (let y = 40; y < 100; y++) {
  for (let x = 40; x < 200; x++) {
    const i = (y * W + x) * 3;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    if (r > 140 && g > 100 && b < 150 && r > b + 50) {
      console.log('Sample gold pixel at (' + x + ',' + y + '): ' + hex(i));
      break;
    }
  }
}

// ---- Find maroon rule pixels ----
console.log('\n=== MAROON RULE DETECTION ===');
let maroonRows = new Map();
for (let y = 40; y < 300; y++) {
  for (let x = 40; x < W - 40; x++) {
    const i = (y * W + x) * 3;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    // Maroon: R medium-high, G low, B low, R > G significantly
    if (r > 90 && r < 180 && g < 70 && b < 70 && r > g + 30) {
      if (!maroonRows.has(y)) maroonRows.set(y, 0);
      maroonRows.set(y, maroonRows.get(y) + 1);
    }
  }
}
const maroonYs = [...maroonRows.entries()].filter(([, c]) => c > 3).map(([y]) => y);
if (maroonYs.length > 0) {
  console.log('Maroon pixel rows:', maroonYs.slice(0, 30).join(', '));
  // Sample maroon color
  for (let y = 40; y < 150; y++) {
    for (let x = 40; x < 400; x++) {
      const i = (y * W + x) * 3;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      if (r > 90 && r < 180 && g < 70 && b < 70 && r > g + 30) {
        console.log('Sample maroon pixel at (' + x + ',' + y + '): ' + hex(i));
        break;
      }
    }
    break;
  }
} else {
  console.log('No maroon pixels found - scanning entire image...');
  for (let y = 0; y < H; y += 5) {
    for (let x = 0; x < W; x += 5) {
      const i = (y * W + x) * 3;
      const r = data[i], g = data[i + 1], b = data[i + 2];
      if (r > 80 && r < 200 && g < 90 && b < 90 && r > g + 25) {
        console.log('Found maroon at (' + x + ',' + y + '): ' + hex(i));
        process.exit(0);
      }
    }
  }
  console.log('No maroon pixels anywhere');
}

// ---- Oval opening - precise detection ----
console.log('\n=== OVAL OPENING (precise) ===');
// Scan the top-right quadrant for the gold oval rim.
// The oval frame outer extent source: x 600-820, y 70-340
// Print: x = 41 + 600*1.6808 = 1050 to 41 + 820*1.6808 = 1420
// Print: y = 114 + 70*1.6808 = 232 to 114 + 340*1.6808 = 685
// Find gold pixels in this region that form an oval
let minOx = W, maxOx = 0, minOy = H, maxOy = 0;
let ovalGoldCount = 0;
for (let y = 200; y < 750; y++) {
  for (let x = 950; x < 1500; x++) {
    const i = (y * W + x) * 3;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    if (r > 140 && g > 100 && b < 150 && r > b + 50) {
      ovalGoldCount++;
      if (x < minOx) minOx = x;
      if (x > maxOx) maxOx = x;
      if (y < minOy) minOy = y;
      if (y > maxOy) maxOy = y;
    }
  }
}
if (ovalGoldCount > 0) {
  console.log('Oval gold rim: x', minOx, '-', maxOx, 'y', minOy, '-', maxOy);
  console.log('Oval gold rim CSS: x', (minOx / 1588 * 794).toFixed(1), 'y', (minOy / 2246 * 1123).toFixed(1), 'w', ((maxOx - minOx) / 1588 * 794).toFixed(1), 'h', ((maxOy - minOy) / 2246 * 1123).toFixed(1));
  
  // Now find the white INSIDE the oval (the opening)
  // The opening is inside the gold rim. Sample the center.
  const cx = Math.round((minOx + maxOx) / 2);
  const cy = Math.round((minOy + maxOy) / 2);
  const rx = Math.round((maxOx - minOx) / 2);
  const ry = Math.round((maxOy - minOy) / 2);
  
  // Find the inner white boundary - scan inward from the gold rim
  // The inner edge of the gold rim is the slot boundary
  console.log('Oval center: (' + cx + ',' + cy + '), rx:', rx, 'ry:', ry);
  console.log('Inner opening CSS estimate: x', ((cx - rx + 2) / 1588 * 794).toFixed(1), 'y', ((cy - ry + 2) / 2246 * 1123).toFixed(1), 'w', ((rx * 2 - 4) / 1588 * 794).toFixed(1), 'h', ((ry * 2 - 4) / 2246 * 1123).toFixed(1));
} else {
  console.log('No oval gold pixels found in expected region');
}

// ---- Parvati figure lowest point ----
console.log('\n=== PARVATI FIGURE LOWEST POINT ===');
// Source figure approx: x 300-520, y 60-250
// Print: x = 41 + 300*1.6808 = 545 to 41 + 520*1.6808 = 915
// Print: y = 114 + 60*1.6808 = 215 to 114 + 250*1.6808 = 534
let figBottom = 0;
for (let y = 200; y < 600; y++) {
  for (let x = 500; x < 1000; x++) {
    const i = (y * W + x) * 3;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    // Figure lines are gold/dark, not white cream
    if (!isWhite(r, g, b) && !(r > 200 && g > 200 && b > 180)) {
      if (y > figBottom) figBottom = y;
    }
  }
}
if (figBottom > 0) {
  console.log('Figure lowest pixel y:', figBottom, '-> CSS y:', (figBottom / 2246 * 1123).toFixed(1));
} else {
  console.log('Figure not detected in expected region');
}

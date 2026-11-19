import sharp from 'sharp';

const img = sharp('assets/frames/parvati.jpg');
const {data, info} = await img.removeAlpha().raw().toBuffer({resolveWithObject: true});
const W = info.width, H = info.height;
const isWhite = (r, g, b) => r > 245 && g > 245 && b > 245;
const isGold = (r, g, b) => r > 140 && g > 100 && b < 160 && r > b + 40;
const isMaroon = (r, g, b) => r > 80 && r < 200 && g < 90 && b < 90 && r > g + 25;
const hex = (i) => '#' + [data[i], data[i + 1], data[i + 2]].map(v => v.toString(16).padStart(2, '0')).join('');

// Helper: scan along a line, return positions where predicate is true
function scanH(y, x0, x1, pred) {
  const hits = [];
  for (let x = x0; x <= x1; x++) {
    const i = (y * W + x) * 3;
    if (pred(data[i], data[i + 1], data[i + 2])) hits.push(x);
  }
  return hits;
}
function scanV(x, y0, y1, pred) {
  const hits = [];
  for (let y = y0; y <= y1; y++) {
    const i = (y * W + x) * 3;
    if (pred(data[i], data[i + 1], data[i + 2])) hits.push(y);
  }
  return hits;
}

// Expected oval center in print px
const cx = 1234, cy = 468;

// Scan horizontal line through oval center to find left/right gold rim
console.log('=== OVAL RIM: horizontal scan at y=' + cy + ' ===');
const hits = scanH(cy, 1000, 1450, isGold);
if (hits.length > 0) {
  // Group consecutive hits
  let groups = [];
  let cur = [hits[0], hits[0]];
  for (let k = 1; k < hits.length; k++) {
    if (hits[k] === cur[1] + 1) cur[1] = hits[k];
    else { groups.push(cur); cur = [hits[k], hits[k]]; }
  }
  groups.push(cur);
  console.log('Gold rim groups:', groups.map(g => g.join('-')).join(', '));
  // The leftmost and rightmost groups are the oval rim
  const leftRim = groups[0];
  const rightRim = groups[groups.length - 1];
  console.log('Left rim:', leftRim.join('-'), 'Right rim:', rightRim.join('-'));
  const openingLeft = leftRim[1] + 1;
  const openingRight = rightRim[0] - 1;
  console.log('Opening: x', openingLeft, '-', openingRight, 'w', (openingRight - openingLeft + 1));
}

// Scan vertical line through oval center to find top/bottom gold rim
console.log('\n=== OVAL RIM: vertical scan at x=' + cx + ' ===');
const vHits = scanV(cx, 300, 700, isGold);
if (vHits.length > 0) {
  let groups = [];
  let cur = [vHits[0], vHits[0]];
  for (let k = 1; k < vHits.length; k++) {
    if (vHits[k] === cur[1] + 1) cur[1] = vHits[k];
    else { groups.push(cur); cur = [vHits[k], vHits[k]]; }
  }
  groups.push(cur);
  console.log('Gold rim groups:', groups.map(g => g.join('-')).join(', '));
  const topRim = groups[0];
  const bottomRim = groups[groups.length - 1];
  console.log('Top rim:', topRim.join('-'), 'Bottom rim:', bottomRim.join('-'));
  const openingTop = topRim[1] + 1;
  const openingBottom = bottomRim[0] - 1;
  console.log('Opening: y', openingTop, '-', openingBottom, 'h', (openingBottom - openingTop + 1));
}

// Convert to CSS
console.log('\n=== OVAL SLOT (CSS px) ===');
const cssX = (px) => (px / 1588 * 794).toFixed(1);
const cssY = (px) => (px / 2246 * 1123).toFixed(1);
const cssW = (px) => (px / 1588 * 794).toFixed(1);
const cssH = (px) => (px / 2246 * 1123).toFixed(1);

// ---- Maroon inner rule ----
console.log('\n=== MAROON INNER RULE: scan ===');
// Scan top edge inward from gold border to find maroon line
// Gold border top is around y=150, maroon rule is just inside
const topMaroon = scanH(165, 100, W - 100, isMaroon);
console.log('Maroon hits at y=165:', topMaroon.slice(0, 10).join(', '), 'count:', topMaroon.length);

// Scan left edge inward
const leftMaroon = scanV(65, 100, H - 100, isMaroon);
console.log('Maroon hits at x=65:', leftMaroon.slice(0, 10).join(', '), 'count:', leftMaroon.length);

// Find maroon rule position on each side by scanning strips
function findRule(strip, pred, isHorizontal) {
  const hits = {};
  if (isHorizontal) {
    for (let y = strip.y0; y <= strip.y1; y++) {
      for (let x = strip.x0; x <= strip.x1; x++) {
        const i = (y * W + x) * 3;
        if (pred(data[i], data[i + 1], data[i + 2])) {
          if (!hits[y]) hits[y] = 0;
          hits[y]++;
        }
      }
    }
    // Find rows with most maroon hits
    const rows = Object.entries(hits).filter(([, c]) => c > 5).map(([y]) => parseInt(y));
    return rows;
  } else {
    for (let x = strip.x0; x <= strip.x1; x++) {
      for (let y = strip.y0; y <= strip.y1; y++) {
        const i = (y * W + x) * 3;
        if (pred(data[i], data[i + 1], data[i + 2])) {
          if (!hits[x]) hits[x] = 0;
          hits[x]++;
        }
      }
    }
    const cols = Object.entries(hits).filter(([, c]) => c > 5).map(([x]) => parseInt(x));
    return cols;
  }
}

// Top maroon rule: scan strip just inside top border
const topRuleRows = findRule({x0: 100, x1: W - 100, y0: 155, y1: 200}, isMaroon, true);
console.log('Top maroon rule rows:', topRuleRows.slice(0, 10).join(', '));

// Left maroon rule: scan strip just inside left border
const leftRuleCols = findRule({x0: 55, x1: 100, y0: 100, y1: H - 100}, isMaroon, false);
console.log('Left maroon rule cols:', leftRuleCols.slice(0, 10).join(', '));

// Sample maroon color
for (let y = 160; y <= 170; y++) {
  for (let x = 200; x <= 400; x++) {
    const i = (y * W + x) * 3;
    if (isMaroon(data[i], data[i + 1], data[i + 2])) {
      console.log('Maroon sample at (' + x + ',' + y + '): ' + hex(i));
      break;
    }
  }
  break;
}

// Sample gold color
for (let y = 150; y <= 160; y++) {
  for (let x = 100; x <= 300; x++) {
    const i = (y * W + x) * 3;
    if (isGold(data[i], data[i + 1], data[i + 2])) {
      console.log('Gold sample at (' + x + ',' + y + '): ' + hex(i));
      break;
    }
  }
  break;
}

// Ink sample: dark line in Parvati figure
console.log('\n=== INK SAMPLE (dark line in figure) ===');
for (let y = 200; y <= 400; y++) {
  for (let x = 550; x <= 850; x++) {
    const i = (y * W + x) * 3;
    const r = data[i], g = data[i + 1], b = data[i + 2];
    if (r < 80 && g < 60 && b < 60) {
      console.log('Dark pixel at (' + x + ',' + y + '): ' + hex(i));
      break;
    }
  }
  break;
}

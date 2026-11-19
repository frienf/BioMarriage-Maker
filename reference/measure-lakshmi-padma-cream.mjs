// Measure lakshmi-padma-cream print copy: opening, moulding, borders, figure lowest point.
// Run: node reference/measure-lakshmi-padma-cream.mjs
import sharp from 'sharp';
const f = 'assets/frames/lakshmi-padma-cream.jpg';
const { data, info } = await sharp(f).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height;
const px = (x, y) => { const i = (y * W + x) * 3; return [data[i], data[i + 1], data[i + 2]]; };
const isWhite = (x, y) => { const [r, g, b] = px(x, y); return r >= 252 && g >= 252 && b >= 252; };
const isGold = (x, y) => { const [r, g, b] = px(x, y); return r > 140 && g > 95 && b < 150 && (r - b) > 35 && (g - b) > 5; };
const isDarkArt = (x, y) => { const [r, g, b] = px(x, y); return (r + g + b) / 3 < 230; };

// 1. Opening interior: pure-white pixels in the top-right quadrant.
let ominX = W, ominY = H, omaxX = 0, omaxY = 0;
for (let y = 0; y < 900; y++) for (let x = 800; x < W - 60; x++) if (isWhite(x, y)) {
  if (x < ominX) ominX = x; if (x > omaxX) omaxX = x; if (y < ominY) ominY = y; if (y > omaxY) omaxY = y;
}
console.log('OPENING pure-white bbox print:', ominX, ominY, omaxX, omaxY);
console.log('OPENING CSS:', ominX / 2, ominY / 2, 'w=', (omaxX - ominX + 1) / 2, 'h=', (omaxY - ominY + 1) / 2);

// top edge per column (first white from top in arch zone), sample every 20px
console.log('TOP EDGE samples (x, firstWhiteY):');
for (let x = ominX + 10; x <= omaxX - 10; x += 18) {
  let y0 = -1; for (let y = ominY; y < ominY + 220; y++) if (isWhite(x, y)) { y0 = y; break; }
  console.log(`  x=${x} y=${y0} css=(${x / 2},${y0 / 2})`);
}
// left/right edges per row
console.log('SIDE EDGE samples (y, leftWhite, rightWhite):');
for (let y = ominY + 40; y <= omaxY - 10; y += 30) {
  let L = -1, R = -1;
  for (let x = ominX - 60; x < ominX + 120; x++) if (isWhite(x, y)) { L = x; break; }
  for (let x = omaxX + 60; x > omaxX - 120; x--) if (isWhite(x, y)) { R = x; break; }
  console.log(`  y=${y} L=${L} R=${R} cssL=${L / 2} cssR=${R / 2}`);
}
// bottom edge per column
console.log('BOTTOM EDGE samples (x, lastWhiteY):');
for (let x = ominX + 40; x <= omaxX - 40; x += 30) {
  let y1 = -1; for (let y = omaxY; y > omaxY - 120; y--) if (isWhite(x, y)) { y1 = y; break; }
  console.log(`  x=${x} y=${y1} cssY=${y1 / 2}`);
}
// 2. Moulding: gold frame outer extent around opening.
let gminX = W, gminY = H, gmaxX = 0, gmaxY = 0;
for (let y = ominY - 160; y < omaxY + 120 && y < H; y++) for (let x = ominX - 160; x < omaxX + 200 && x < W; x++) {
  if (x < 0 || y < 0) continue;
  if (isGold(x, y)) { if (x < gminX) gminX = x; if (x > gmaxX) gmaxX = x; if (y < gminY) gminY = y; if (y > gmaxY) gmaxY = y; }
}
console.log('FRAME gold outer bbox print:', gminX, gminY, gmaxX, gmaxY);
console.log('FRAME CSS:', gminX / 2, gminY / 2, gmaxX / 2, gmaxY / 2);
console.log('MOULDING CSS L/R/T/B:', (ominX - gminX) / 2, (gmaxX - omaxX) / 2, (ominY - gminY) / 2, (gmaxY - omaxY) / 2);
// largest reach toward text (left + bottom of frame)
console.log('  left reach:', (ominX - gminX) / 2, 'bottom reach:', (gmaxY - omaxY) / 2);

// 3. Inner border edges at mid-height/width (scan for dark art clusters).
function leftInnerEdge(y) { let last = -1; for (let x = 40; x < 260; x++) if (isDarkArt(x, y)) last = x; return last; }
function rightInnerEdge(y) { let last = -1; for (let x = W - 40; x > W - 260; x--) if (isDarkArt(x, y)) last = x; return last; }
function topInnerEdge(x) { let last = -1; for (let y = 40; y < 280; y++) if (isDarkArt(x, y)) last = y; return last; }
function bottomInnerEdge(x) { let last = -1; for (let y = H - 40; y > H - 300; y--) if (isDarkArt(x, y)) last = y; return last; }
for (const y of [700, 1123, 1600]) console.log(`BORDER y=${y} leftInner print=${leftInnerEdge(y)} css=${leftInnerEdge(y) / 2} rightInner print=${rightInnerEdge(y)} css=${rightInnerEdge(y) / 2}`);
for (const x of [400, 794, 1200]) console.log(`BORDER x=${x} topInner print=${topInnerEdge(x)} css=${topInnerEdge(x) / 2} bottomInner print=${bottomInnerEdge(x)} css=${bottomInnerEdge(x) / 2}`);

// 4. Figure lowest point: gold pixels in figure box.
let fminY = H, fmaxY = 0, fminX = W, fmaxX = 0;
for (let y = 0; y < 800; y++) for (let x = 500; x < 1100; x++) if (isGold(x, y)) {
  if (y > fmaxY) fmaxY = y; if (y < fminY) fminY = y; if (x < fminX) fminX = x; if (x > fmaxX) fmaxX = x;
}
console.log('FIGURE gold bbox print:', fminX, fminY, fmaxX, fmaxY, 'CSS lowest y=', fmaxY / 2, 'h=', (fmaxY - fminY + 1) / 2);

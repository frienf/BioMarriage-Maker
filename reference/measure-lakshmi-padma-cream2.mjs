// Measure v2: seeded opening + isolated frame/border/figure.
import sharp from 'sharp';
const f = 'assets/frames/lakshmi-padma-cream.jpg';
const { data, info } = await sharp(f).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height;
const px = (x, y) => { const i = (y * W + x) * 3; return [data[i], data[i + 1], data[i + 2]]; };
const isWhite = (x, y) => { const [r, g, b] = px(x, y); return r >= 252 && g >= 252 && b >= 252; };
const isGold = (x, y) => { const [r, g, b] = px(x, y); return r > 140 && g > 95 && b < 150 && (r - b) > 35; };
const isDarkArt = (x, y) => { const [r, g, b] = px(x, y); return (r + g + b) / 3 < 230; };

// Seed inside opening (visually centre of arch interior).
const seedX = 1245, seedY = 450;
console.log('seed white?', isWhite(seedX, seedY), px(seedX, seedY));
// Opening bbox: from seed expand to gold/edge in 4 dirs (per row/col scans).
function leftWhite(y) { for (let x = seedX; x > 900; x--) if (!isWhite(x, y)) return x + 1; return -1; }
function rightWhite(y) { for (let x = seedX; x < 1580; x++) if (!isWhite(x, y)) return x - 1; return -1; }
function topWhite(x) { for (let y = seedY; y > 100; y--) if (!isWhite(x, y)) return y + 1; return -1; }
function bottomWhite(x) { for (let y = seedY; y < 900; y++) if (!isWhite(x, y)) return y - 1; return -1; }
for (const y of [300, 400, 500, 600, 640]) console.log(`ROW y=${y} L=${leftWhite(y)} R=${rightWhite(y)}`);
for (const x of [1100, 1200, 1245, 1300, 1380]) console.log(`COL x=${x} T=${topWhite(x)} B=${bottomWhite(x)}`);
// precise bbox over arch zone x 1080-1410, y 200-680
let ominX = W, ominY = H, omaxX = 0, omaxY = 0;
for (let y = 180; y < 700; y++) for (let x = 1060; x < 1440; x++) if (isWhite(x, y)) {
  if (x < ominX) ominX = x; if (x > omaxX) omaxX = x; if (y < ominY) ominY = y; if (y > omaxY) omaxY = y;
}
console.log('OPENING bbox print:', ominX, ominY, omaxX, omaxY, 'CSS x/y/w/h:', ominX / 2, ominY / 2, (omaxX - ominX + 1) / 2, (omaxY - ominY + 1) / 2);
// top outline: for each x, first white from y=ominY downward (the cusped edge)
console.log('TOP OUTLINE (x, topWhiteY print, css):');
for (let x = ominX; x <= omaxX; x += 14) { let t = -1; for (let y = ominY; y < ominY + 260; y++) if (isWhite(x, y)) { t = y; break; } console.log(`  x=${x} t=${t} cssX=${x / 2} cssY=${t / 2}`); }
console.log('BOTTOM per col (x, bottomWhiteY):');
for (let x = ominX + 30; x <= omaxX - 30; x += 30) console.log(`  x=${x} b=${bottomWhite(x)} css=${bottomWhite(x) / 2}`);
// frame gold (isolate: x 1020-1480, y 120-800) outer extent
let gminX = W, gminY = H, gmaxX = 0, gmaxY = 0;
for (let y = 120; y < 800; y++) for (let x = 1020; x < 1490; x++) if (isGold(x, y)) {
  if (x < gminX) gminX = x; if (x > gmaxX) gmaxX = x; if (y < gminY) gminY = y; if (y > gmaxY) gmaxY = y;
}
console.log('FRAME gold outer (isolated) print:', gminX, gminY, gmaxX, gmaxY);
console.log('MOULDING CSS L/R/T/B:', (ominX - gminX) / 2, (gmaxX - omaxX) / 2, (ominY - gminY) / 2, (gmaxY - omaxY) / 2);
// border inner edges (exclude arch/figure rows)
function leftInnerEdge(y) { let last = -1; for (let x = 40; x < 260; x++) if (isDarkArt(x, y)) last = x; return last; }
function rightInnerEdge(y) { let last = -1; for (let x = W - 40; x > W - 260; x--) if (isDarkArt(x, y)) last = x; return last; }
function topInnerEdge(x) { let last = -1; for (let y = 40; y < 280; y++) if (isDarkArt(x, y)) last = y; return last; }
function bottomInnerEdge(x) { let last = -1; for (let y = H - 40; y > H - 300; y--) if (isDarkArt(x, y)) last = y; return last; }
for (const y of [900, 1123, 1500]) console.log(`BORDER y=${y} Lprint=${leftInnerEdge(y)} Lcss=${leftInnerEdge(y) / 2} Rprint=${rightInnerEdge(y)} Rcss=${rightInnerEdge(y) / 2} Rinset=${794 - rightInnerEdge(y) / 2}`);
for (const x of [300, 500, 700]) console.log(`BORDER x=${x} Tprint=${topInnerEdge(x)} Tcss=${topInnerEdge(x) / 2} Bprint=${bottomInnerEdge(x)} Bcss=${bottomInnerEdge(x) / 2} Binset=${1123 - bottomInnerEdge(x) / 2}`);
// figure gold (x 550-1020, y 80-720, exclude arch x>1020)
let fminY = H, fmaxY = 0, fminX = W, fmaxX = 0;
for (let y = 80; y < 720; y++) for (let x = 550; x < 1020; x++) if (isGold(x, y)) {
  if (y > fmaxY) fmaxY = y; if (y < fminY) fminY = y; if (x < fminX) fminX = x; if (x > fmaxX) fmaxX = x;
}
console.log('FIGURE gold bbox print:', fminX, fminY, fmaxX, fmaxY, 'CSS lowest y=', fmaxY / 2);

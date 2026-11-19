// Trace cusped arch outline -> CSS path relative to slot origin.
import sharp from 'sharp';
const f = 'assets/frames/lakshmi-padma-cream.jpg';
const { data, info } = await sharp(f).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width;
const px = (x, y) => { const i = (y * W + x) * 3; return [data[i], data[i + 1], data[i + 2]]; };
const isWhite = (x, y) => { const [r, g, b] = px(x, y); return r >= 252 && g >= 252 && b >= 252; };
const seedX = 1245, seedY = 450;
const leftWhite = (y) => { for (let x = seedX; x > 1000; x--) if (!isWhite(x, y)) return x + 1; return -1; };
const rightWhite = (y) => { for (let x = seedX; x < 1420; x++) if (!isWhite(x, y)) return x - 1; return -1; };
const topWhite = (x) => { for (let y = seedY; y > 150; y--) if (!isWhite(x, y)) return y + 1; return -1; };
const bottomWhite = (x) => { for (let y = seedY; y < 750; y++) if (!isWhite(x, y)) return y - 1; return -1; };

// extremes
let minL = 1e9, maxR = 0, minT = 1e9, maxB = 0;
console.log('ROW scans:');
for (let y = 380; y <= 660; y += 20) { const L = leftWhite(y), R = rightWhite(y); if (L > 0 && L < minL) minL = L; if (R > maxR) maxR = R; console.log(`  y=${y} L=${L} R=${R}`); }
console.log('minL', minL, 'maxR', maxR);
for (let x = 1086; x <= 1370; x += 8) { const t = topWhite(x); const b = bottomWhite(x); if (t > 0 && t < minT) minT = t; if (b > maxB) maxB = b; console.log(`  x=${x} T=${t} B=${b}`); }
console.log('minT', minT, 'maxB', maxB, 'CSS slot x/y/w/h:', minL / 2, minT / 2, (maxR - minL + 1) / 2, (maxB - minT + 1) / 2);
// Path: sample top edge every 6 CSS px (12 print px)
const ox = minL, oy = minT;
let pts = [];
for (let x = minL; x <= maxR; x += 6) { const t = topWhite(x); if (t > 0) pts.push([x, t]); }
if (pts[pts.length - 1][0] !== maxR) pts.push([maxR, topWhite(maxR)]);
const bottomY = maxB;
const lowL = leftWhite(bottomY), lowR = rightWhite(bottomY);
console.log('bottom row L/R:', lowL, lowR);
// Build path in CSS relative coords: start bottom-left, up left side to first top pt, across top pts, down right side, across bottom.
let p = `M ${((lowL - ox) / 2).toFixed(1)} ${((bottomY - oy) / 2).toFixed(1)}`;
for (const [x, t] of [...pts].reverse()) p += ` L ${((x - ox) / 2).toFixed(1)} ${((t - oy) / 2).toFixed(1)}`;
p += ` L ${((lowR - ox) / 2).toFixed(1)} ${((bottomY - oy) / 2).toFixed(1)} Z`;
console.log('PATH:', p);

// Trace v3: rim inner face (gold-ish threshold) -> slot + path.
import sharp from 'sharp';
const f = 'assets/frames/lakshmi-padma-cream.jpg';
const { data, info } = await sharp(f).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width;
const px = (x, y) => { const i = (y * W + x) * 3; return [data[i], data[i + 1], data[i + 2]]; };
const isRim = (x, y) => { const [r, g, b] = px(x, y); return r > 140 && (r - b) > 22 && (g - b) > 8; };
const seedX = 1245, seedY = 480;
const leftRim = (y) => { for (let x = seedX; x > 1000; x--) if (isRim(x, y)) return x; return -1; };
const rightRim = (y) => { for (let x = seedX; x < 1420; x++) if (isRim(x, y)) return x; return -1; };
const topRim = (x) => { for (let y = seedY; y > 150; y--) if (isRim(x, y)) return y; return -1; };
const bottomRim = (x) => { for (let y = seedY; y < 780; y++) if (isRim(x, y)) return y; return -1; };
console.log('ROWS (leftRim/rightRim):');
let minL = 1e9, maxR = 0;
for (let y = 380; y <= 660; y += 20) { const L = leftRim(y), R = rightRim(y); if (L > 0 && L < minL) minL = L; if (R > maxR) maxR = R; console.log(`  y=${y} L=${L} R=${R}`); }
console.log('COLS (topRim/bottomRim):');
let minT = 1e9, maxB = 0;
for (let x = 1080; x <= 1370; x += 8) { const t = topRim(x), b = bottomRim(x); if (t > 0 && t < minT) minT = t; if (b > maxB) maxB = b; console.log(`  x=${x} T=${t} B=${b}`); }
console.log('minL', minL, 'maxR', maxR, 'minT', minT, 'maxB', maxB);
console.log('CSS slot x/y/w/h:', minL / 2, minT / 2, (maxR - minL + 1) / 2, (maxB - minT + 1) / 2);
const ox = minL, oy = minT, bY = maxB;
let pts = [];
for (let x = minL; x <= maxR; x += 6) { const t = topRim(x); if (t > 0) pts.push([x, t]); }
const lowL = leftRim(bY - 14), lowR = rightRim(bY - 14);
console.log('near-bottom L/R:', lowL, lowR);
let p = `M ${((lowL - ox) / 2).toFixed(1)} ${((bY - oy) / 2).toFixed(1)}`;
for (const [x, t] of [...pts.slice().reverse()]) p += ` L ${((x - ox) / 2).toFixed(1)} ${((t - oy) / 2).toFixed(1)}`;
p += ` L ${((lowR - ox) / 2).toFixed(1)} ${((bY - oy) / 2).toFixed(1)} Z`;
console.log('PATH:', p);

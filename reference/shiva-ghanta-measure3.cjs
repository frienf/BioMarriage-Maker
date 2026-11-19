// Final Phase 3 measurements for shiva-ghanta: continuity-based rule detection
// (mode of innermost-art histograms), density-bucketed bell scan, bar profile,
// dome trace, colour samples, and lower-chain visual crops.
// Run from repo root: node reference/shiva-ghanta-measure3.cjs
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const FILE = 'assets/frames/shiva-ghanta.jpg';
const OUT = 'reference/shiva-ghanta-crops';

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const { data, info } = await sharp(FILE).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, C = info.channels;
  const get = (x, y) => { const i = (y * W + x) * C; return [data[i], data[i + 1], data[i + 2]]; };
  const lum = (x, y) => { const [r, g, b] = get(x, y); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };

  // 1. side rules: per-row innermost dark pixel (scan inward->outward), histogram over x
  const histL = new Map();
  for (let y = 700; y <= 1900; y++) {
    for (let x = 340; x >= 100; x--) { if (lum(x, y) < 215) { histL.set(x, (histL.get(x) || 0) + 1); break; } }
  }
  console.log('1. left rule histogram (x:rows of 1201):',
    JSON.stringify([...histL.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8)));
  const histR = new Map();
  for (let y = 700; y <= 1900; y++) {
    for (let x = W - 340; x <= W - 100; x++) { if (lum(x, y) < 215) { histR.set(x, (histR.get(x) || 0) + 1); break; } }
  }
  console.log('1b. right rule histogram:', JSON.stringify([...histR.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8)));

  // 2. bottom rule: per-column topmost dark scanning down from y=1700, histogram over y
  const histB = new Map();
  for (let x = 300; x <= 1290; x++) {
    for (let y = 1700; y <= 2050; y++) { if (lum(x, y) < 215) { histB.set(y, (histB.get(y) || 0) + 1); break; } }
  }
  console.log('2. bottom rule histogram (y:cols of 991):',
    JSON.stringify([...histB.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8)));

  // 3. bell density per 25px bucket in the chain bands (bells = dense blobs, rays = thin)
  for (const [name, x0, x1] of [['left', 320, 600], ['right', W - 600, W - 320]]) {
    const rows = [];
    for (let y0 = 860; y0 < 1260; y0 += 25) {
      let c215 = 0, lo = 0, lox = 0;
      for (let y = y0; y < y0 + 25; y++) {
        for (let x = x0; x <= x1; x++) {
          if (lum(x, y) < 215) { c215++; if (y > lo) { lo = y; lox = x; } }
        }
      }
      rows.push(`${y0}-${y0 + 24}:${c215}${c215 ? ` (last ${lox},${lo})` : ''}`);
    }
    console.log(`3. ${name} chain <215 per 25px bucket:`, rows.join(' | '));
  }

  // 4. centre column profile through the bottom bar (opening bottom / band bottom)
  const prof = [];
  for (let y = 730; y <= 845; y++) prof.push(`${y}:${Math.round(lum(794, y))}`);
  console.log('4. centre col lum 730..845:', prof.join(' '));

  // 5. dome trace y 336..500 (clean zone below the crescent)
  for (let y = 336; y <= 500; y += 8) {
    let l = NaN, r = NaN;
    for (let x = 794; x > 500; x--) { if (lum(x, y) < 215) { l = x; break; } }
    for (let x = 794; x < 1090; x++) { if (lum(x, y) < 215) { r = x; break; } }
    console.log(`5. y ${y} (CSS ${(y / 2).toFixed(0)}) left ${l} (CSS ${(l / 2).toFixed(1)}) right ${r} (CSS ${(r / 2).toFixed(1)})`);
  }

  // 6. colour samples
  const samples = [
    ['rule left', 162, 1500], ['rule bottom', 794, 1968],
    ['dome band dark', 700, 322], ['bar inner band', 700, 792], ['bar hatched', 700, 812],
    ['bell dark outline', 90, 1000], ['paper clean', 794, 1200]
  ];
  for (const [n, x, y] of samples) {
    const [r, g, b] = get(x, y);
    console.log(`6. ${n} @(${x},${y}) #${[r, g, b].map(v => v.toString(16).padStart(2, '0')).join('')}`);
  }

  // 7. lower-chain visual crops
  const crops = [
    ['left-lower-2x', { left: 300, top: 840, width: 340, height: 340 }, 680],
    ['right-lower-2x', { left: W - 640, top: 840, width: 340, height: 340 }, 680]
  ];
  for (const [name, region, width] of crops) {
    await sharp(FILE).extract(region).resize({ width, kernel: 'nearest' }).png().toFile(path.join(OUT, `${name}.png`));
    console.log('7. saved', name);
  }
}

main().catch((e) => { console.error(e); process.exit(1); });

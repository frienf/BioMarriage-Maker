// Phase 3 measurement helper for shiva-ghanta (run from repo root: node reference/shiva-ghanta-measure.cjs)
// Prints numbers measured on the 1588 x 2246 print copy (2 print px = 1 CSS px)
// and saves zoomed crops to reference/shiva-ghanta-crops/ for visual checks.
const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const FILE = 'assets/frames/shiva-ghanta.jpg';
const OUT = 'reference/shiva-ghanta-crops';

async function main() {
  fs.mkdirSync(OUT, { recursive: true });
  const { data, info } = await sharp(FILE).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, C = info.channels;
  console.log('print copy:', W, 'x', H, 'channels', C);
  const get = (x, y) => { const i = (y * W + x) * C; return [data[i], data[i + 1], data[i + 2]]; };
  const lumAt = (x, y) => { const [r, g, b] = get(x, y); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };

  // ---- A. innermost side-border tips inside the text-zone band (print y 860..2040) ----
  const bandY = [860, 2040];
  let leftTip = 0;
  for (let y = bandY[0]; y <= bandY[1]; y++) {
    for (let x = 0; x < 600; x++) { if (lumAt(x, y) < 235) { if (x > leftTip) leftTip = x; break; } }
  }
  let rightTip = W;
  for (let y = bandY[0]; y <= bandY[1]; y++) {
    for (let x = W - 1; x >= W - 600; x--) { if (lumAt(x, y) < 235) { if (x < rightTip) rightTip = x; break; } }
  }
  let bottomTip = 0;
  for (let x = leftTip + 20; x <= rightTip - 20; x++) {
    for (let y = H - 1; y > 1400; y--) { if (lumAt(x, y) < 235) { if (y > bottomTip) bottomTip = y; break; } }
  }
  console.log('A. text-zone innermost tips: left print', leftTip, '=> CSS', leftTip / 2,
    '| right print', rightTip, '=> CSS', rightTip / 2,
    '| bottom print', bottomTip, '=> CSS', bottomTip / 2);

  // ---- B. lowest reach of side ornaments (bells/crescents) outside the arch (arch x 617..971) ----
  for (const [name, x0, x1] of [['left', 100, 610], ['right', W - 610, W - 100]]) {
    let maxGoldY = 0, maxGoldX = 0, maxArtY = 0, maxArtX = 0;
    for (let y = 500; y < 1800; y++) {
      for (let x = x0; x <= x1; x++) {
        const l = lumAt(x, y);
        if (l < 215) { if (y > maxGoldY) { maxGoldY = y; maxGoldX = x; } }
        else if (l < 235) { if (y > maxArtY) { maxArtY = y; maxArtX = x; } }
      }
    }
    console.log(`B. ${name} band x[${x0},${x1}]: lowest gold print (${maxGoldX},${maxGoldY}) CSS y ${maxGoldY / 2}` +
      ` | lowest mid art (${maxArtX},${maxArtY}) CSS y ${maxArtY / 2}`);
  }

  // ---- C. crown curve trace: opening inner edge per row (scan from centre outward to gold) ----
  const trace = [];
  for (let y = 236; y <= 700; y += 4) {
    let lEdge = NaN, rEdge = NaN;
    for (let x = 794; x > 500; x--) { if (lumAt(x, y) < 215) { lEdge = x; break; } }
    for (let x = 794; x < 1090; x++) { if (lumAt(x, y) < 215) { rEdge = x; break; } }
    trace.push([y, lEdge, rEdge]);
  }
  for (const [y, l, r] of trace) {
    console.log(`C. y print ${y} (CSS ${y / 2})  left ${l} (CSS ${(l / 2).toFixed(1)})  right ${r} (CSS ${(r / 2).toFixed(1)})`);
  }

  // ---- D. bottom bar of the arch below the opening ----
  let barBottom = 0;
  for (let x = 640; x <= 950; x += 2) {
    for (let y = 800; y < 900; y++) { if (lumAt(x, y) < 215) { if (y > barBottom) barBottom = y; break; } }
  }
  console.log('D. arch bottom bar lowest gold print y', barBottom, '=> CSS', barBottom / 2);

  // ---- E. colour samples ----
  const pts = {
    'paper text-zone centre': [500, 1400], 'paper text-zone left': [300, 1500],
    'paper near bottom': [794, 1900], 'border gold (left border mid)': [200, 1500],
    'arch frame gold': [640, 600], 'bottom border': [794, 2100]
  };
  for (const [name, [x, y]] of Object.entries(pts)) {
    const [r, g, b] = get(x, y);
    console.log(`E. ${name} @print(${x},${y}): rgb(${r},${g},${b}) #${[r, g, b].map(v => v.toString(16).padStart(2, '0')).join('')}`);
  }

  // ---- F. visual crops ----
  const crops = [
    ['overview', { left: 0, top: 0, width: W, height: H }, 400],
    ['arch-zone', { left: 450, top: 150, width: 700, height: 750 }, 700],
    ['left-bells', { left: 280, top: 500, width: 380, height: 420 }, 760],
    ['right-bells', { left: W - 660, top: 500, width: 380, height: 420 }, 760],
    ['left-border-textzone', { left: 100, top: 800, width: 420, height: 1320 }, 210],
    ['bottom-border', { left: 100, top: 1930, width: 1400, height: 316 }, 700],
    ['bottom-left-corner', { left: 0, top: 1880, width: 520, height: 366 }, 520],
    ['bottom-right-corner', { left: W - 520, top: 1880, width: 520, height: 366 }, 520]
  ];
  for (const [name, region, width] of crops) {
    const out = path.join(OUT, `${name}.png`);
    await sharp(FILE).extract(region).resize({ width }).png().toFile(out);
    console.log('F. saved', out);
  }
}

main().catch((e) => { console.error(e); process.exit(1); });

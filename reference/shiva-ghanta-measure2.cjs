// Refined Phase 3 measurements for shiva-ghanta (run from repo root).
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
  const lumAt = (x, y) => { const [r, g, b] = get(x, y); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };

  // 1. innermost side tips in the text zone (print y 860..2040): per row, scan
  //    from INSIDE (x 590 / W-590) outward to the first art pixel.
  let leftTip = 0;
  for (let y = 860; y <= 2040; y++) {
    for (let x = 590; x > 0; x--) { if (lumAt(x, y) < 235) { if (x > leftTip) leftTip = x; break; } }
  }
  let rightTip = W;
  for (let y = 860; y <= 2040; y++) {
    for (let x = W - 590; x < W; x++) { if (lumAt(x, y) < 235) { if (x < rightTip) rightTip = x; break; } }
  }
  let bottomTip = 0;
  for (let x = leftTip + 20; x <= rightTip - 20; x++) {
    for (let y = 1400; y < H; y++) { if (lumAt(x, y) < 235) { if (y > bottomTip) bottomTip = y; break; } }
  }
  console.log('1. innermost tips: left print', leftTip, 'CSS', leftTip / 2,
    '| right print', rightTip, 'CSS', rightTip / 2, '| bottom print', bottomTip, 'CSS', bottomTip / 2);

  // 2. lowest ornament above the text zone (chains/bells/arch), excluding the
  //    page border columns.
  let lowArtY = 0, lowArtX = 0, lowGoldY = 0, lowGoldX = 0;
  for (let y = 300; y < 1100; y++) {
    for (let x = 190; x <= 1398; x++) {
      const l = lumAt(x, y);
      if (l < 235) { if (y > lowArtY) { lowArtY = y; lowArtX = x; } }
      if (l < 215) { if (y > lowGoldY) { lowGoldY = y; lowGoldX = x; } }
    }
  }
  console.log('2. lowest art print', `(${lowArtX},${lowArtY})`, 'CSS y', lowArtY / 2,
    '| lowest gold', `(${lowGoldX},${lowGoldY})`, 'CSS y', lowGoldY / 2);

  // 3. arch frame outer edges: contiguous gold run from the opening edge outward
  for (const y of [420, 500, 600, 700]) {
    let lOut = NaN;
    for (let x = 616; x > 400; x--) { if (lumAt(x, y) >= 235) { lOut = x + 1; break; } }
    let rOut = NaN;
    for (let x = 972; x < 1180; x++) { if (lumAt(x, y) >= 235) { rOut = x - 1; break; } }
    console.log(`3. row y=${y} print: frame outer left ${lOut} (CSS ${(lOut / 2).toFixed(1)}), outer right ${rOut} (CSS ${(rOut / 2).toFixed(1)})`);
  }

  // 4. bottom bar: for each column, first gold scanning UP from y=1000 (bar bottom edge),
  //    and first gold scanning DOWN from y=760 (bar top edge).
  let barBottom = 0, barTop = H;
  for (let x = 640; x <= 950; x++) {
    for (let y = 1000; y > 700; y--) { if (lumAt(x, y) < 235) { if (y > barBottom) barBottom = y; break; } }
    for (let y = 760; y < 1000; y++) { if (lumAt(x, y) < 235) { if (y < barTop) barTop = y; break; } }
  }
  console.log('4. bar top print', barTop, 'CSS', barTop / 2, '| bar bottom print', barBottom, 'CSS', barBottom / 2);

  // 5. opening bottom at the centre column: last cream row above the bar
  let openBottom = 0;
  for (let y = 700; y < 850; y++) { if (lumAt(794, y) > 238) openBottom = y; }
  console.log('5. opening bottom (last cream at x=794) print', openBottom, 'CSS', openBottom / 2);

  // 6. centre-column luminance profile y 250..400 (crown / frame apex / opening)
  const profile = [];
  for (let y = 250; y <= 400; y++) profile.push(`${y}:${Math.round(lumAt(794, y))}`);
  console.log('6. centre col lum 250..400:', profile.join(' '));

  // 7. crown topmost gold
  let crownTop = H;
  for (let y = 100; y < 340; y++) {
    for (let x = 680; x <= 910; x++) { if (lumAt(x, y) < 215) { if (y < crownTop) crownTop = y; break; } }
  }
  console.log('7. crown topmost gold print y', crownTop, 'CSS', crownTop / 2);

  // 8. zoomed crops for visual verification
  const crops = [
    ['apex-4x', { left: 690, top: 280, width: 210, height: 130 }, 840],
    ['bar-2x', { left: 540, top: 730, width: 510, height: 150 }, 1020],
    ['left-chain-2x', { left: 300, top: 560, width: 330, height: 300 }, 660],
    ['right-chain-2x', { left: W - 630, top: 560, width: 330, height: 300 }, 660]
  ];
  for (const [name, region, width] of crops) {
    const out = path.join(OUT, `${name}.png`);
    await sharp(FILE).extract(region).resize({ width, kernel: 'nearest' }).png().toFile(out);
    console.log('8. saved', out);
  }

  // 9. colour samples
  const samples = [
    ['field centre', 794, 1500], ['field left', 300, 1300], ['field right', 1290, 1300],
    ['field low', 794, 1950], ['bell body (left border)', 90, 1000], ['rule left', 160, 1500],
    ['rule bottom', 794, 1965]
  ];
  for (const [name, x, y] of samples) {
    const [r, g, b] = get(x, y);
    console.log(`9. ${name} @(${x},${y}): #${[r, g, b].map(v => v.toString(16).padStart(2, '0')).join('')}`);
  }
  // darkest pixel in the text zone (watermark check) + paper average
  let darkLum = 255, darkAt = [0, 0], sumR = 0, sumG = 0, sumB = 0, n = 0;
  for (let y = 860; y < 2040; y += 4) {
    for (let x = 180; x < 1408; x += 4) {
      const [r, g, b] = get(x, y); const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      sumR += r; sumG += g; sumB += b; n++;
      if (l < darkLum) { darkLum = l; darkAt = [x, y]; }
    }
  }
  const [dr, dg, db] = get(darkAt[0], darkAt[1]);
  console.log(`9. darkest text-zone pixel @${darkAt}: #${[dr, dg, db].map(v => v.toString(16).padStart(2, '0')).join('')} (lum ${darkLum.toFixed(0)}); paper avg #${[Math.round(sumR / n), Math.round(sumG / n), Math.round(sumB / n)].map(v => v.toString(16).padStart(2, '0')).join('')}`);
}

main().catch((e) => { console.error(e); process.exit(1); });

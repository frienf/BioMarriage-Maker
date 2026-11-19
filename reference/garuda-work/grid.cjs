const sharp = require('sharp');
(async () => {
  const W = 896, H = 1200;
  const step = 50;
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">`;
  for (let x = step; x < W; x += step) svg += `<line x1="${x}" y1="0" x2="${x}" y2="${H}" stroke="rgba(255,0,0,0.45)" stroke-width="1"/><text x="${x + 1}" y="12" font-size="11" fill="red">${x}</text>`;
  for (let y = step; y < H; y += step) svg += `<line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="rgba(255,0,0,0.45)" stroke-width="1"/><text x="2" y="${y - 2}" font-size="11" fill="red">${y}</text>`;
  svg += '</svg>';
  await sharp('reference/garuda.jpg').composite([{ input: Buffer.from(svg), left: 0, top: 0 }]).jpeg({ quality: 88 }).toFile('reference/garuda-work/grid.jpg');
  console.log('ok');
})().catch(e => { console.error(e); process.exit(1); });

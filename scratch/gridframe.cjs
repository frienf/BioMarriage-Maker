const sharp = require('sharp');
(async () => {
  const base = await sharp('assets/frames/shri-chakra.jpg').extract({ left: 1000, top: 160, width: 430, height: 160 }).resize(430 * 4, 160 * 4, { kernel: 'nearest' }).toBuffer();
  const lines = [];
  for (let x = 1000; x <= 1430; x += 20) { const px = (x - 1000) * 4; lines.push(`<line x1="${px}" y1="0" x2="${px}" y2="640" stroke="red" stroke-width="1" stroke-opacity="0.6"/><text x="${px + 1}" y="12" fill="red" font-size="13" font-family="monospace">${x}</text>`); }
  for (let y = 160; y <= 320; y += 10) { const py = (y - 160) * 4; lines.push(`<line x1="0" y1="${py}" x2="1720" y2="${py}" stroke="red" stroke-width="1" stroke-opacity="0.6"/><text x="1" y="${py + 11}" fill="red" font-size="13" font-family="monospace">${y}</text>`); }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1720" height="640">${lines.join('')}</svg>`;
  await sharp(base).composite([{ input: Buffer.from(svg), left: 0, top: 0 }]).png().toFile('reference/shri-frame-grid.png');
  const b2 = await sharp('assets/frames/shri-chakra.jpg').extract({ left: 1000, top: 600, width: 430, height: 190 }).resize(430 * 4, 190 * 4, { kernel: 'nearest' }).toBuffer();
  const lines2 = [];
  for (let x = 1000; x <= 1430; x += 20) { const px = (x - 1000) * 4; lines2.push(`<line x1="${px}" y1="0" x2="${px}" y2="760" stroke="red" stroke-width="1" stroke-opacity="0.6"/><text x="${px + 1}" y="13" fill="red" font-size="13" font-family="monospace">${x}</text>`); }
  for (let y = 600; y <= 790; y += 10) { const py = (y - 600) * 4; lines2.push(`<line x1="0" y1="${py}" x2="1720" y2="${py}" stroke="red" stroke-width="1" stroke-opacity="0.6"/><text x="1" y="${py + 12}" fill="red" font-size="13" font-family="monospace">${y}</text>`); }
  const svg2 = `<svg xmlns="http://www.w3.org/2000/svg" width="1720" height="760">${lines2.join('')}</svg>`;
  await sharp(b2).composite([{ input: Buffer.from(svg2), left: 0, top: 0 }]).png().toFile('reference/shri-frame-grid-b.png');
})();

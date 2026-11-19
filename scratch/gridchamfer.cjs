const sharp = require('sharp');
(async () => {
  const base = await sharp('assets/frames/shri-chakra.jpg').extract({ left: 1000, top: 250, width: 220, height: 220 }).resize(220 * 8, 220 * 8, { kernel: 'nearest' }).toBuffer();
  const lines = [];
  for (let x = 1000; x <= 1220; x += 10) { const px = (x - 1000) * 8; lines.push(`<line x1="${px}" y1="0" x2="${px}" y2="1760" stroke="red" stroke-width="1" stroke-opacity="0.55"/><text x="${px + 1}" y="12" fill="red" font-size="13" font-family="monospace">${x}</text>`); }
  for (let y = 250; y <= 470; y += 10) { const py = (y - 250) * 8; lines.push(`<line x1="0" y1="${py}" x2="1760" y2="${py}" stroke="red" stroke-width="1" stroke-opacity="0.55"/><text x="1" y="${py + 12}" fill="red" font-size="13" font-family="monospace">${y}</text>`); }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1760" height="1760">${lines.join('')}</svg>`;
  await sharp(base).composite([{ input: Buffer.from(svg), left: 0, top: 0 }]).png().toFile('reference/shri-chamfer-tl.png');
  // and the bottom-left chamfer for symmetry
  const base2 = await sharp('assets/frames/shri-chakra.jpg').extract({ left: 1000, top: 560, width: 220, height: 190 }).resize(220 * 8, 190 * 8, { kernel: 'nearest' }).toBuffer();
  const lines2 = [];
  for (let x = 1000; x <= 1220; x += 10) { const px = (x - 1000) * 8; lines2.push(`<line x1="${px}" y1="0" x2="${px}" y2="1520" stroke="red" stroke-width="1" stroke-opacity="0.55"/><text x="${px + 1}" y="12" fill="red" font-size="13" font-family="monospace">${x}</text>`); }
  for (let y = 560; y <= 750; y += 10) { const py = (y - 560) * 8; lines2.push(`<line x1="0" y1="${py}" x2="1760" y2="${py}" stroke="red" stroke-width="1" stroke-opacity="0.55"/><text x="1" y="${py + 12}" fill="red" font-size="13" font-family="monospace">${y}</text>`); }
  const svg2 = `<svg xmlns="http://www.w3.org/2000/svg" width="1760" height="1520">${lines2.join('')}</svg>`;
  await sharp(base2).composite([{ input: Buffer.from(svg2), left: 0, top: 0 }]).png().toFile('reference/shri-chamfer-bl.png');
})();

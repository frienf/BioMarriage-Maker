const sharp = require('sharp');
(async () => {
  const base = await sharp('assets/frames/shri-chakra.jpg').extract({ left: 700, top: 120, width: 300, height: 180 }).resize(300 * 6, 180 * 6, { kernel: 'nearest' }).toBuffer();
  const lines = [];
  for (let x = 700; x <= 1000; x += 20) { const px = (x - 700) * 6; lines.push(`<line x1="${px}" y1="0" x2="${px}" y2="1080" stroke="red" stroke-width="1" stroke-opacity="0.6"/><text x="${px + 1}" y="13" fill="red" font-size="13" font-family="monospace">${x}</text>`); }
  for (let y = 120; y <= 300; y += 10) { const py = (y - 120) * 6; lines.push(`<line x1="0" y1="${py}" x2="1800" y2="${py}" stroke="red" stroke-width="1" stroke-opacity="0.6"/><text x="1" y="${py + 12}" fill="red" font-size="13" font-family="monospace">${y}</text>`); }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1800" height="1080">${lines.join('')}</svg>`;
  await sharp(base).composite([{ input: Buffer.from(svg), left: 0, top: 0 }]).png().toFile('reference/shri-apex-grid.png');
})();

const sharp = require('sharp');
(async () => {
  const base = await sharp('assets/frames/shri-chakra.jpg').extract({ left: 640, top: 230, width: 560, height: 420 }).resize(560 * 3, 420 * 3, { kernel: 'nearest' }).toBuffer();
  const lines = [];
  for (let x = 640; x <= 1200; x += 20) { const px = (x - 640) * 3; lines.push(`<line x1="${px}" y1="0" x2="${px}" y2="1260" stroke="red" stroke-width="1" stroke-opacity="0.5"/><text x="${px + 1}" y="13" fill="red" font-size="13" font-family="monospace">${x}</text>`); }
  for (let y = 230; y <= 650; y += 20) { const py = (y - 230) * 3; lines.push(`<line x1="0" y1="${py}" x2="1680" y2="${py}" stroke="red" stroke-width="1" stroke-opacity="0.5"/><text x="1" y="${py + 13}" fill="red" font-size="13" font-family="monospace">${y}</text>`); }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1680" height="1260">${lines.join('')}</svg>`;
  await sharp(base).composite([{ input: Buffer.from(svg), left: 0, top: 0 }]).png().toFile('reference/shri-crown-grid.png');
})();

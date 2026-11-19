const sharp = require('sharp');
(async () => {
  let lines = [];
  for (let x = 800; x <= 896; x += 10) {
    const px = ((x - 800) * 6.25).toFixed(1);
    lines.push(`<line x1="${px}" y1="0" x2="${px}" y2="687" stroke="red" stroke-width="1" stroke-opacity="0.8"/>`);
  }
  for (let y = 1090; y <= 1200; y += 10) {
    const py = ((y - 1090) * 6.25).toFixed(1);
    lines.push(`<line x1="0" y1="${py}" x2="600" y2="${py}" stroke="red" stroke-width="1" stroke-opacity="0.8"/>`);
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="687">${lines.join('')}</svg>`;
  const base = await sharp('reference/shri-chakra.jpg').extract({ left: 800, top: 1090, width: 96, height: 110 }).resize(600, 687, { kernel: 'nearest' }).toBuffer();
  await sharp(base).composite([{ input: Buffer.from(svg), left: 0, top: 0 }]).png().toFile('reference/shri-star-grid.png');
})();

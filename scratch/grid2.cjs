const sharp = require('sharp');
(async () => {
  const x0 = 790, y0 = 1095, W = 106, H = 85, scale = 7;
  const lines = [];
  for (let x = 790; x <= 896; x += 5) {
    const px = (x - x0) * scale;
    lines.push(`<line x1="${px}" y1="0" x2="${px}" y2="${H * scale}" stroke="red" stroke-width="1" stroke-opacity="0.7"/>`);
    lines.push(`<text x="${px + 1}" y="10" fill="red" font-size="12" font-family="monospace">${x}</text>`);
  }
  for (let y = 1095; y <= 1180; y += 5) {
    const py = (y - y0) * scale;
    lines.push(`<line x1="0" y1="${py}" x2="${W * scale}" y2="${py}" stroke="red" stroke-width="1" stroke-opacity="0.7"/>`);
    lines.push(`<text x="1" y="${py + 10}" fill="red" font-size="12" font-family="monospace">${y}</text>`);
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W * scale}" height="${H * scale}">${lines.join('')}</svg>`;
  const base = await sharp('reference/shri-chakra.jpg').extract({ left: x0, top: y0, width: W, height: H }).resize(W * scale, H * scale, { kernel: 'nearest' }).toBuffer();
  await sharp(base).composite([{ input: Buffer.from(svg), left: 0, top: 0 }]).png().toFile('reference/shri-br-zoom.png');
})();

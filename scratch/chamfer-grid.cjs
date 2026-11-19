const sharp = require('sharp');
(async () => {
  const x0 = 1055, y0 = 288, W2 = 52, H2 = 60, s = 14;
  const lines = [];
  for (let x = x0; x <= x0 + W2; x += 5) {
    const px = (x - x0) * s;
    lines.push(`<line x1="${px}" y1="0" x2="${px}" y2="${H2 * s}" stroke="red" stroke-width="1" stroke-opacity="0.6"/>`);
    lines.push(`<text x="${px + 1}" y="12" fill="red" font-size="11" font-family="monospace">${x}</text>`);
  }
  for (let y = y0; y <= y0 + H2; y += 5) {
    const py = (y - y0) * s;
    lines.push(`<line x1="0" y1="${py}" x2="${W2 * s}" y2="${py}" stroke="red" stroke-width="1" stroke-opacity="0.6"/>`);
    lines.push(`<text x="1" y="${py + 11}" fill="red" font-size="11" font-family="monospace">${y}</text>`);
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W2 * s}" height="${H2 * s}">${lines.join('')}</svg>`;
  const base = await sharp('assets/frames/shri-chakra.jpg').extract({ left: x0, top: y0, width: W2, height: H2 }).resize(W2 * s, H2 * s, { kernel: 'nearest' }).toBuffer();
  await sharp(base).composite([{ input: Buffer.from(svg), left: 0, top: 0 }]).png().toFile('reference/chamfer-tl-8x.png');
})();

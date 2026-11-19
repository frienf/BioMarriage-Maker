const sharp = require('sharp');
(async () => {
  const args = process.argv.slice(2);
  const x0 = +args[0], y0 = +args[1], x1 = +args[2], y1 = +args[3], out = args[4], scale = +args[5] || 4;
  const W = x1 - x0, H = y1 - y0;
  const lines = [];
  for (let x = Math.ceil(x0 / 10) * 10; x <= x1; x += 10) {
    const px = ((x - x0) * scale).toFixed(1);
    lines.push(`<line x1="${px}" y1="0" x2="${px}" y2="${H * scale}" stroke="red" stroke-width="1" stroke-opacity="0.75"/>`);
    lines.push(`<text x="${+px + 1}" y="9" fill="red" font-size="11" font-family="monospace">${x}</text>`);
  }
  for (let y = Math.ceil(y0 / 10) * 10; y <= y1; y += 10) {
    const py = ((y - y0) * scale).toFixed(1);
    lines.push(`<line x1="0" y1="${py}" x2="${W * scale}" y2="${py}" stroke="red" stroke-width="1" stroke-opacity="0.75"/>`);
    lines.push(`<text x="1" y="${+py - 1}" fill="red" font-size="11" font-family="monospace">${y}</text>`);
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W * scale}" height="${H * scale}">${lines.join('')}</svg>`;
  const base = await sharp('reference/shri-chakra.jpg').extract({ left: x0, top: y0, width: W, height: H }).resize(W * scale, H * scale, { kernel: 'nearest' }).toBuffer();
  await sharp(base).composite([{ input: Buffer.from(svg), left: 0, top: 0 }]).png().toFile(out);
})();

const sharp = require('sharp');
(async () => {
  const W = 1588, H = 2246;
  const css2p = 2;
  const slot = { x: 322.5 * css2p, y: 183 * css2p, rx: 151 * css2p / 2, ry: 151 * css2p / 2 };
  const textBox = { x: 100 * css2p, y: 382 * css2p, w: 594 * css2p, h: 606 * css2p };
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
<ellipse cx="${slot.x + slot.rx}" cy="${slot.y + slot.ry}" rx="${slot.rx}" ry="${slot.ry}" fill="none" stroke="red" stroke-width="3"/>
<rect x="${textBox.x}" y="${textBox.y}" width="${textBox.w}" height="${textBox.h}" fill="none" stroke="#00C800" stroke-width="3"/>
<line x1="0" y1="732" x2="${W}" y2="732" stroke="#0000FF" stroke-width="2" stroke-dasharray="8 6"/>
<line x1="0" y1="764" x2="${W}" y2="764" stroke="#FF00FF" stroke-width="2" stroke-dasharray="8 6"/>
</svg>`;
  await sharp('assets/frames/garuda.jpg').composite([{ input: Buffer.from(svg), left: 0, top: 0 }]).jpeg({ quality: 90 }).toFile('reference/garuda-work/measure-overlay.jpg');
  console.log('ok');
})().catch(e => { console.error(e); process.exit(1); });

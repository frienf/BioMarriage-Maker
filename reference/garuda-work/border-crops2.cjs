const sharp = require('sharp');
(async () => {
  const box = { left: 240, top: 195, width: 320, height: 110 };
  const scale = 6;
  const w = box.width * scale, h = box.height * scale;
  let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">`;
  for (let x = 0; x <= box.width; x += 10) svg += `<line x1="${x * scale}" y1="0" x2="${x * scale}" y2="${h}" stroke="rgba(255,0,0,0.5)" stroke-width="1"/><text x="${x * scale + 1}" y="11" font-size="11" fill="red">${box.left + x}</text>`;
  for (let y = 0; y <= box.height; y += 5) svg += `<line x1="0" y1="${y * scale}" x2="${w}" y2="${y * scale}" stroke="rgba(255,0,0,0.5)" stroke-width="1"/><text x="1" y="${y * scale + 11}" font-size="11" fill="red">${box.top + y}</text>`;
  svg += '</svg>';
  await sharp('assets/frames/garuda.jpg').extract(box).resize(w, h, { kernel: 'nearest' }).composite([{ input: Buffer.from(svg), left: 0, top: 0 }]).png().toFile('reference/garuda-work/edge-top2-grid.png');
  console.log('ok');
})().catch(e => { console.error(e); process.exit(1); });

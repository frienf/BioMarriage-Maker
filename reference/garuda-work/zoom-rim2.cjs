const sharp = require('sharp');
(async () => {
  const jobs = [
    ['rim-right-16x', { left: 950, top: 470, width: 80, height: 90 }],
    ['rim-top-16x', { left: 760, top: 330, width: 150, height: 70 }],
    ['rim-bottom-16x', { left: 760, top: 630, width: 150, height: 90 }],
  ];
  for (const [name, box] of jobs) {
    const img = sharp('assets/frames/garuda.jpg').extract(box);
    const scale = 12;
    const w = box.width * scale, h = box.height * scale;
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">`;
    for (let x = 0; x <= box.width; x += 2) svg += `<line x1="${x * scale}" y1="0" x2="${x * scale}" y2="${h}" stroke="rgba(255,0,0,0.6)" stroke-width="1"/><text x="${x * scale + 1}" y="12" font-size="11" fill="red">${box.left + x}</text>`;
    for (let y = 0; y <= box.height; y += 2) svg += `<line x1="0" y1="${y * scale}" x2="${w}" y2="${y * scale}" stroke="rgba(255,0,0,0.6)" stroke-width="1"/><text x="1" y="${y * scale + 11}" font-size="11" fill="red">${box.top + y}</text>`;
    svg += '</svg>';
    await img.resize(w, h, { kernel: 'nearest' }).composite([{ input: Buffer.from(svg), left: 0, top: 0 }]).png().toFile(`reference/garuda-work/${name}.png`);
    console.log('done', name);
  }
})().catch(e => { console.error(e); process.exit(1); });

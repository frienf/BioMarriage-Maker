const sharp = require('sharp');
(async () => {
  const jobs = [
    ['rim-left', { left: 560, top: 440, width: 150, height: 140 }, 8],
    ['rim-bottom', { left: 700, top: 620, width: 270, height: 130 }, 8],
    ['rim-right', { left: 950, top: 440, width: 130, height: 140 }, 8],
    ['rim-top', { left: 700, top: 300, width: 270, height: 120 }, 8],
    ['group-bottom', { left: 700, top: 620, width: 270, height: 220 }, 4],
  ];
  for (const [name, box, zoom] of jobs) {
    const img = sharp('assets/frames/garuda.jpg').extract(box);
    const scale = zoom;
    const w = box.width * scale, h = box.height * scale;
    let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">`;
    for (let x = 0; x <= box.width; x += 10) svg += `<line x1="${x * scale}" y1="0" x2="${x * scale}" y2="${h}" stroke="rgba(255,0,0,0.5)" stroke-width="1"/><text x="${x * scale + 1}" y="12" font-size="12" fill="red">${box.left + x}</text>`;
    for (let y = 0; y <= box.height; y += 10) svg += `<line x1="0" y1="${y * scale}" x2="${w}" y2="${y * scale}" stroke="rgba(255,0,0,0.5)" stroke-width="1"/><text x="1" y="${y * scale + 10}" font-size="12" fill="red">${box.top + y}</text>`;
    svg += '</svg>';
    await img.resize(w, h, { kernel: 'lanczos3' }).composite([{ input: Buffer.from(svg), left: 0, top: 0 }]).jpeg({ quality: 90 }).toFile(`reference/garuda-work/${name}-grid.jpg`);
    console.log('done', name);
  }
})().catch(e => { console.error(e); process.exit(1); });

const sharp = require('sharp');
(async () => {
  const { data, info } = await sharp('assets/frames/shri-chakra.jpg').raw().toBuffer({ resolveWithObject: true });
  const W = info.width, C = info.channels;
  const lum = (x, y) => { const i = (y * W + x) * C; return 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]; };
  // Crown zone: x 640..940, y 130..520
  let minY = info.height, maxY = 0, minX = W, maxX = 0;
  for (let y = 130; y < 520; y++) for (let x = 640; x < 940; x++) if (lum(x, y) < 232) { if (y < minY) minY = y; if (y > maxY) maxY = y; if (x < minX) minX = x; if (x > maxX) maxX = x; }
  console.log('crown group bbox:', minX, minY, maxX, maxY);
  // lowest painted pixel row profile around y 460-480
  for (let y = 455; y <= 485; y++) { let n = 0; for (let x = 640; x < 940; x++) if (lum(x, y) < 232) n++; if (n) console.log('y', y, 'px', n); }
  // frame opening: scan col x=1180 for the inner gold line top and bottom (inside horizontal span 1043..1382)
  // from the earlier scan: inner thin line top at y 189-219?? now grid shows inner top line around y 295-300 in the full image; this crop showed the frame's chamfer apex at y~1030 in the first grid? redo col scan y 250..340 for x=1180
  const col = [];
  for (let y = 250; y < 350; y++) col.push(`${y}:${lum(1180, y) | 0}`);
  console.log('col1180 250..350:', col.join(' '));
  // frame opening vertical faces: left inner face at y = 440: from earlier row scan: inner line 1057-1060; cream starts 1061/1062
  // bottom inner line: col 1180 lower: earlier scan showed dark at y 714-735
  const colB = [];
  for (let y = 690; y < 770; y++) colB.push(`${y}:${lum(1180, y) | 0}`);
  console.log('col1180 690..770:', colB.join(' '));
  // outer bottom line:
  for (let y = 735; y < 780; y++) colB.push(`${y}:${lum(1180, y) | 0}`);
})();

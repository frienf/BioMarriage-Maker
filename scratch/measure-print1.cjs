const sharp = require('sharp');
(async () => {
  const { data, info } = await sharp('assets/frames/shri-chakra.jpg').raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, C = info.channels;
  const lum = (x, y) => { const i = (y * W + x) * C; return 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]; };
  const inb = (x, y, t) => lum(x, y) < t;
  // Crown: gold pixels (lum < 235) in x 600..1150, y 60..560 (print px)
  let minX = W, maxX = -1, minY = H, maxY = -1;
  for (let y = 60; y < 560; y++) for (let x = 600; x < 1150; x++) if (inb(x, y, 225)) { if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
  console.log('crown group bbox:', minX, minY, maxX, maxY, 'lowest painted Y:', maxY);
  // Photo frame: scan the frame's columns for the outer and inner edges
  // outer frame bbox in top-right zone
  minX = W; maxX = -1; minY = H; maxY = -1;
  for (let y = 100; y < 800; y++) for (let x = 900; x < 1560; x++) if (inb(x, y, 200)) { if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
  console.log('frame outer bbox (lum<200):', minX, minY, maxX, maxY);
  // opening: inside innermost line. Scan a horizontal line through the frame's middle (y=mid)
  const midY = 440;
  const row = [];
  for (let x = 900; x < 1420; x++) row.push(`${x}:${lum(x, midY) | 0}`);
  console.log('frame mid row:', row.join(' '));
  // top inner line position: scan column x = 1180 (inside horizontal span)
  const col = [];
  for (let y = 180; y < 330; y++) col.push(`${y}:${lum(1180, y) | 0}`);
  console.log('frame col 1180:', col.join(' '));
  // left inner face of inner gold line: col scan at left edge of frame, y = 440
  const colL = [];
  for (let x = 1025; x < 1125; x++) colL.push(`${x}:${lum(x, midY) | 0}`);
  console.log('frame left scan y=mid:', colL.join(' '));
  // bottom line:
  const colB = [];
  for (let y = 640; y < 760; y++) colB.push(`${y}:${lum(1180, y) | 0}`);
  console.log('frame col 1180 bottom:', colB.join(' '));
})();

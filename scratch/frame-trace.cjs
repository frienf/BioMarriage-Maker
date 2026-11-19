const sharp = require('sharp');
(async () => {
  const { data, info } = await sharp('assets/frames/shri-chakra.jpg').raw().toBuffer({ resolveWithObject: true });
  const W = info.width, C = info.channels;
  const lum = (x, y) => { const i = (y * W + x) * C; return 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]; };
  console.log('top horizontal inner line y-extent at several x (first <235, last <235):');
  for (const x of [1120, 1180, 1240, 1300, 1340, 1362]) {
    let f = -1, l = -1;
    for (let y = 280; y < 330; y++) { if (lum(x, y) < 235) { if (f < 0) f = y; l = y; } }
    console.log('x', x, '->', f, '-', l);
  }
  console.log('left vertical line x-extent at several y:');
  for (const y of [400, 500, 600]) {
    let f = -1, l = -1;
    for (let x = 1040; x < 1085; x++) { if (lum(x, y) < 235) { if (f < 0) f = x; l = x; } }
    console.log('y', y, '->', f, '-', l);
  }
  console.log('right vertical line x-extent:');
  for (const y of [400, 500, 600]) {
    let f = -1, l = -1;
    for (let x = 1350; x < 1395; x++) { if (lum(x, y) < 235) { if (f < 0) f = x; l = x; } }
    console.log('y', y, '->', f, '-', l);
  }
  console.log('bottom horizontal inner line y-extent:');
  for (const x of [1120, 1180, 1240, 1300, 1340, 1362]) {
    let f = -1, l = -1;
    for (let y = 700; y < 745; y++) { if (lum(x, y) < 235) { if (f < 0) f = y; l = y; } }
    console.log('x', x, '->', f, '-', l);
  }
  console.log('top-left chamfer inner face (x -> lowest y of inner line):');
  for (let x = 1058; x <= 1102; x += 2) {
    let l = -1;
    for (let y = 288; y < 340; y++) { if (lum(x, y) < 235) l = y; }
    console.log('x', x, 'lastLineY', l);
  }
  console.log('top-right chamfer inner face:');
  for (let x = 1324; x <= 1368; x += 2) {
    let l = -1;
    for (let y = 288; y < 340; y++) { if (lum(x, y) < 235) l = y; }
    console.log('x', x, 'lastLineY', l);
  }
  console.log('bottom-left chamfer inner face (x -> highest y of inner line):');
  for (let x = 1058; x <= 1102; x += 2) {
    let f = -1;
    for (let y = 730; y >= 660; y--) { if (lum(x, y) < 235) f = y; }
    console.log('x', x, 'firstLineY', f);
  }
  console.log('bottom-right chamfer inner face:');
  for (let x = 1324; x <= 1368; x += 2) {
    let f = -1;
    for (let y = 730; y >= 660; y--) { if (lum(x, y) < 235) f = y; }
    console.log('x', x, 'firstLineY', f);
  }
})();

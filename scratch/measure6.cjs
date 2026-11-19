const sharp = require('sharp');
(async () => {
  const { data, info } = await sharp('reference/shri-chakra.jpg').raw().toBuffer({ resolveWithObject: true });
  const W = info.width, C = info.channels;
  const lum = (x, y) => { const i = (y * W + x) * C; return 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]; };
  // Crown: gold pixels lum<225 in the top-centre zone x 300..600, y 0..400 (dark is border; crown is gold/brown)
  // find bbox of non-cream pixels in that zone (cream ~233-250); use threshold <225
  let minX = W, maxX = 0, minY = info.height, maxY = 0;
  for (let y = 20; y < 420; y++) for (let x = 280; x < 620; x++) {
    if (lum(x, y) < 225) { if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
  }
  console.log('crown-ish bbox (includes top border):', minX, minY, maxX, maxY);
  // narrower: the crown is around x 340..560, y 40..250; find rows where pixels in x 380..520 are < 200
  minY = info.height; maxY = 0;
  for (let y = 20; y < 420; y++) for (let x = 360; x < 540; x++) if (lum(x, y) < 200) { if (y < minY) minY = y; if (y > maxY) maxY = y; }
  console.log('crown vertical extent (x 360..540, lum<200):', minY, maxY);
  // horizontal extent at crown rows
  minX = W; maxX = 0;
  for (let y = 60; y < 260; y++) for (let x = 280; x < 640; x++) if (lum(x, y) < 200) { if (x < minX) minX = x; if (x > maxX) maxX = x; }
  console.log('crown horizontal extent (y 60..260):', minX, maxX);
  // Photo frame: scan for its bbox in top-right zone x 560..850, y 60..400
  minX = W; maxX = 0; minY = info.height; maxY = 0;
  for (let y = 60; y < 420; y++) for (let x = 560; x < 850; x++) if (lum(x, y) < 210) { if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
  console.log('frame bbox (lum<210):', minX, minY, maxX, maxY);
  // The frame opening: bright rectangle inside; find its edges: scan the frame's mid row
  const mid = 200;
  for (const y of [110, 150, 200, 250, 290, 330, 380]) {
    let f = -1, l = -1;
    for (let x = 560; x < 850; x++) if (lum(x, y) < 150) { if (f < 0) f = x; l = x; }
    console.log('row', y, 'dark first/last', f, l);
  }
})();

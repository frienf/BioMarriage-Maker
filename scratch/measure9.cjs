const sharp = require('sharp');
(async () => {
  const { data, info } = await sharp('reference/shri-chakra.jpg').raw().toBuffer({ resolveWithObject: true });
  const W = info.width, C = info.channels;
  const px = (x, y) => [data[(y * W + x) * C], data[(y * W + x) * C + 1], data[(y * W + x) * C + 2]];
  const hex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
  console.log('paper samples', ['400,900', '500,1050', '300,950', '600,1000', '350,850'].map(s => { const [x, y] = s.split(',').map(Number); return hex(px(x, y)); }));
  console.log('navy border', ['26,600', '860,400', '448,30', '30,1000'].map(s => { const [x, y] = s.split(',').map(Number); return hex(px(x, y)); }));
  console.log('gold border line', ['22,600', '32,600', '100,1180'].map(s => { const [x, y] = s.split(',').map(Number); return hex(px(x, y)); }));
  console.log('crown gold', ['448,60', '430,100', '400,150', '470,160', '448,236'].map(s => { const [x, y] = s.split(',').map(Number); return hex(px(x, y)); }));
  console.log('frame gold', ['590,250', '601,250', '665,123', '665,131', '770,131'].map(s => { const [x, y] = s.split(',').map(Number); return hex(px(x, y)); }));
  // darkest pixels in the open field (excluding border/frame/crown), histogram bottom end
  let samples = [];
  for (let y = 300; y < 1100; y += 3) for (let x = 200; x < 700; x += 3) {
    const c = px(x, y); const l = 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    if (l < 235 && l > 100) samples.push(l);
  }
  samples.sort((a, b) => a - b);
  console.log('field pixels <235 (n=' + samples.length + ') min', samples[0] | 0, 'p1', samples[(samples.length * 0.01) | 0] | 0, 'p5', samples[(samples.length * 0.05) | 0] | 0, 'p50', samples[(samples.length >> 1) | 0] | 0);
  // paper luminance stats of clean field
  let pap = [];
  for (let y = 850; y < 1100; y += 7) for (let x = 220; x < 620; x += 7) { const l = 0.2126 * px(x, y)[0] + 0.7152 * px(x, y)[1] + 0.0722 * px(x, y)[2]; if (l > 225) pap.push(l); }
  pap.sort((a, b) => a - b);
  console.log('clean paper n=' + pap.length, 'median lum', pap[pap.length >> 1] | 0);
})();

const sharp = require('sharp');
(async () => {
  const { data, info } = await sharp('reference/garuda.jpg').removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height;
  const rowMeans = [], colMeans = [];
  for (let y = 0; y < H; y++) {
    let s = 0; for (let x = 0; x < W; x++) { const i = (y * W + x) * 3; s += data[i] + data[i + 1] + data[i + 2]; }
    rowMeans.push(s / (W * 3));
  }
  for (let x = 0; x < W; x++) {
    let s = 0; for (let y = 0; y < H; y++) { const i = (y * W + x) * 3; s += data[i] + data[i + 1] + data[i + 2]; }
    colMeans.push(s / (H * 3));
  }
  const show = (name, arr, first, last) => {
    console.log(name);
    for (let i = 0; i < first; i++) console.log('  edge', i, arr[i].toFixed(1));
    for (let i = arr.length - last; i < arr.length; i++) console.log('  edge', i, arr[i].toFixed(1));
    const interior = arr.slice(3, arr.length - 3);
    console.log('  interior min/max', Math.min(...interior).toFixed(1), Math.max(...interior).toFixed(1));
  };
  show('rows (top/bottom)', rowMeans, 3, 3);
  show('cols (left/right)', colMeans, 3, 3);
})().catch(e => { console.error(e); process.exit(1); });

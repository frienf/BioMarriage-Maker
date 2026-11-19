const sharp = require('sharp');
(async () => {
  const img = sharp('reference/garuda.jpg');
  const { data, info } = await img.removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const px = (x, y) => {
    const i = (y * info.width + x) * 3;
    return [data[i], data[i + 1], data[i + 2]];
  };
  const pts = {
    'field upper-left of centre (empty)': [300, 450],
    'field left mid': [150, 500],
    'field right mid': [700, 600],
    'field lower': [448, 1000],
    'field lower-left': [200, 950],
    'inner field near top-left corner': [120, 120],
    'frame rim dark gold': [430, 175],
    'frame bead ring': [368, 168],
    'goddess gold (head)': [450, 58],
    'lotus petals under goddess': [450, 112],
    'bell gold': [360, 95],
    'chain': [352, 60],
    'border vine line (left)': [45, 500],
    'border gold (top)': [200, 40],
    'inner rule line': [83, 90],
    'watermark line': [420, 600],
    'watermark darkest': [450, 555]
  };
  for (const [label, [x, y]] of Object.entries(pts)) console.log(label.padEnd(38), px(x, y).join(','));
  // dominant colours in the field: quantize
  const hist = new Map();
  for (let i = 0; i < data.length; i += 3) {
    const q = (data[i] >> 4) << 4 | (data[i + 1] >> 4) << 4 | (data[i + 2] >> 4); // rough
    const key = `${data[i] >> 4},${data[i + 1] >> 4},${data[i + 2] >> 4}`;
    hist.set(key, (hist.get(key) || 0) + 1);
  }
  const top = [...hist.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12);
  console.log('\ndominant quanta (r,g,b 4-bit):');
  for (const [k, v] of top) console.log(k, v);
})().catch(e => { console.error(e); process.exit(1); });

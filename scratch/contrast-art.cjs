const sharp = require('sharp');
(async () => {
  const { data, info } = await sharp('assets/frames/shri-chakra.jpg').raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, C = info.channels;
  const lum = (x, y) => { const i = (y * W + x) * C; return 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]; };
  // Text box zone: x 340..1248, y 768..1962 (print px)
  const hist = new Map();
  let mn = 255, mnAt = null;
  const vals = [];
  for (let y = 780; y < 1962; y += 1) for (let x = 340; x < 1248; x++) {
    const l = lum(x, y);
    vals.push(l);
    if (l < mn) { mn = l; mnAt = [x, y]; }
  }
  vals.sort((a, b) => a - b);
  console.log('darkest px in box zone:', mn.toFixed(1), 'at', mnAt);
  console.log('p0.1%', vals[(vals.length * 0.001) | 0] | 0, 'p0.5%', vals[(vals.length * 0.005) | 0] | 0, 'p1%', vals[(vals.length * 0.01) | 0] | 0, 'p5%', vals[(vals.length * 0.05) | 0] | 0);
  // worst-case for accent: the darkest 1% of pixels
  const worst1 = vals[(vals.length * 0.01) | 0];
  const contrast = (ycc) => {
    const lum2 = (h) => { const [r, g, b] = [1, 3, 5].map((i) => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
    const cr = (a, b) => { const [x, y] = [lum2(a), lum2(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
    return cr(ycc, '#2B2116');
  };
  for (const l of [mn, vals[(vals.length * 0.001) | 0], vals[(vals.length * 0.005) | 0], vals[(vals.length * 0.01) | 0], vals[(vals.length * 0.05) | 0], 228, 232]) {
    const hex = '#' + Math.max(0, Math.min(255, Math.round(l))).toString(16).padStart(2, '0').repeat(3).toUpperCase();
    console.log('lum', l.toFixed(0), 'ink contrast', contrast(hex).toFixed(2));
  }
  // accent vs darkest yantra line:
  const cr2 = (a, b) => { const lum2 = (h) => { const [r, g, b] = [1, 3, 5].map((i) => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }; const [x, y] = [lum2(a), lum2(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  for (const l of [mn, vals[(vals.length * 0.001) | 0], vals[(vals.length * 0.01) | 0], vals[(vals.length * 0.05) | 0]]) {
    const hex = '#' + Math.max(0, Math.min(255, Math.round(l))).toString(16).padStart(2, '0').repeat(3).toUpperCase();
    console.log('accent #7A5A1E vs lum', l.toFixed(0), '->', cr2('#7A5A1E', hex).toFixed(2));
  }
})();

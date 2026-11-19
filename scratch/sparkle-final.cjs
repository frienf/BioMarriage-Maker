const sharp = require('sharp');
(async () => {
  const { data, info } = await sharp('assets/frames/shri-chakra.jpg').raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, C = info.channels;
  const at = (x, y) => { const i = (y * W + x) * C; return [data[i], data[i + 1], data[i + 2]]; };
  // star zone in print px: source (790..896, 1100..1192) -> print: 43+(x-21)*1.7567, 110+(y-23)*1.7567
  const s = 1502 / 855;
  const x0 = Math.round(43 + (790 - 21) * s), y0 = Math.round(110 + (1100 - 23) * s);
  const x1 = Math.round(43 + (896 - 21) * s), y1 = Math.round(110 + (1192 - 23) * s);
  let sum = 0, n = 0, mx = 0;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const a = at(x, y), b = at(896 - Math.round((x - 43) / s + 21) + 43, y); // not needed; do flop in print coords about canvas centreline instead
    void a; void b;
  }
  // simpler: compare print BR corner against the flopped BL corner about the canvas centreline is wrong (corners don't flip about canvas centre here).
  // instead: just check the star zone for the grey-flat signature — star pixels were low-sat mid-lum; verify none remain outside art expectation
  let greyish = 0;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
    const [r, g, b] = at(x, y);
    const mx2 = Math.max(r, g, b), mn2 = Math.min(r, g, b);
    if (mx2 - mn2 < 24 && mx2 < 220 && mx2 > 60) greyish++;
  }
  console.log('print star zone', x0, y0, x1, y1, 'greyish4-pt candidates:', greyish);
})();

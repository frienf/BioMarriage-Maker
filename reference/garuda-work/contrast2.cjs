function lum(rgb) {
  const [r, g, b] = rgb.map(v => {
    const x = v / 255;
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const wmDarkest = [225, 217, 198];
const wmSecond = [216, 208, 189];
for (const [name, c] of [['ink #2B2116', hex('#2B2116')], ['accent #7A5A1E', hex('#7A5A1E')], ['rule #C2A25A', hex('#C2A25A')], ['paper #FDFAF1', hex('#FDFAF1')]]) {
  console.log(name, 'vs watermark darkest (225,217,198):', contrast(c, wmDarkest).toFixed(2), ' vs (216,208,189):', contrast(c, wmSecond).toFixed(2), ' vs paper:', contrast(c, hex('#FDFAF1')).toFixed(2));
}

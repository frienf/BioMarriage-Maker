function lum(hex) {
  const [r, g, b] = [1, 3, 5].map(i => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
const paper = '#FDFAF1';
const paperAlt = '#FEFDF7';
const candidates = ['#2B2116', '#221300', '#542C14', '#9A5A20', '#8A5A10', '#7A5A1E', '#6B4A10', '#84601F', '#5E3F10', '#7A5A12', '#6E4F0F', '#8A6A2A', '#A0783C', '#B8964A', '#C2A25A', '#CBAA5B', '#AA8A4A'];
for (const c of candidates) console.log(c, 'vs paper', contrast(paper, c).toFixed(2));
console.log('paper vs paperAlt', contrast(paper, paperAlt).toFixed(2));

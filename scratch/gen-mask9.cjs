const sharp = require('sharp');
(async () => {
  const BOX = { x: 790, y: 1100, w: 106, h: 92 };
  // Sparkle silhouette (measured from the art): tips N(839,1117) E(863,1147) S(839,1167) W(816,1147),
  // deep concave saddles. Everything inside maps back to identical art under the self-mirror,
  // so a slightly generous 8-point star is safe. Kept clear of the vertical border (x >= 868).
  const poly = [
    [839, 1114], // N tip (+3px margin)
    [846, 1126],
    [866, 1136], // upper E shoulder
    [866, 1150],
    [847, 1156],
    [839, 1171], // S tip (+4px margin)
    [831, 1156],
    [813, 1150],
    [813, 1136],
    [832, 1126], // upper W shoulder
  ];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${BOX.w * 8}" height="${BOX.h * 8}"><polygon fill="white" points="${poly.map(([x, y]) => `${((x - BOX.x) * 8).toFixed(1)},${((y - BOX.y) * 8).toFixed(1)}`).join(' ')}"/></svg>`;
  const maskBuf = await sharp(Buffer.from(svg)).resize(BOX.w, BOX.h, { kernel: 'lanczos3' }).blur(1.2).png().toBuffer();
  await sharp(maskBuf).toFile('reference/shri-chakra-sparkle-mask.png');
  const preview = await sharp('reference/shri-chakra.jpg').extract({ left: BOX.x, top: BOX.y, width: BOX.w, height: BOX.h }).composite([{ input: Buffer.from(svg), left: 0, top: 0 }]).png().toBuffer();
  await sharp(preview).resize(BOX.w * 8, BOX.h * 8, { kernel: 'nearest' }).png().toFile('reference/shri-star-poly-view.png');
})();

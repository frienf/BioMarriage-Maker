import sharp from 'sharp';
const src = 'assets/frames/jagannath-soft.jpg';
const slot = { x: 548, y: 114, w: 142, h: 205 };
const px2 = (v) => Math.round(v * 2);
const sx = px2(slot.x), sy = px2(slot.y), sw = px2(slot.w), sh = px2(slot.h);
const legX = px2(16), legY = px2(15);
const pts = [
  [sx + legX, sy], [sx + sw - legX, sy], [sx + sw, sy + legY],
  [sx + sw, sy + sh - legY], [sx + sw - legX, sy + sh], [sx + legX, sy + sh],
  [sx, sy + sh - legY], [sx, sy + legY]
].map(p => p.join(',')).join(' ');
const slotSvg = `<svg width="1588" height="2246"><polygon points="${pts}" fill="none" stroke="#FF0000" stroke-width="4"/></svg>`;
const tx1 = px2(70), tx2 = px2(794 - 69), ty1 = px2(354), ty2 = px2(1123 - 74);
const boxSvg = `<svg width="1588" height="2246"><rect x="${tx1}" y="${ty1}" width="${tx2 - tx1}" height="${ty2 - ty1}" fill="none" stroke="#0000FF" stroke-width="4"/></svg>`;
let img = sharp(src);
img = img.composite([{ input: Buffer.from(slotSvg), top: 0, left: 0 }, { input: Buffer.from(boxSvg), top: 0, left: 0 }]);
await img.toFile('reference/jagannath-soft-measure-overlay.jpg');
console.log('slot print', sx, sy, sw, sh, 'text print', tx1, ty1, tx2, ty2);
await sharp('reference/jagannath-soft-measure-overlay.jpg').extract({ left: 1000, top: 150, width: 588, height: 600 }).resize(1176, 1200, { kernel: 'nearest' }).jpeg({ quality: 95 }).toFile('reference/jagannath-soft-slot-overlay-2x.jpg');
console.log('done');

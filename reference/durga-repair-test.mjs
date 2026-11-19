import sharp from 'sharp';

const src = 'reference/durga-simha.jpg';
const box = { x: 770, y: 1135, w: 70, h: 80 };
const axis = 863;
const mirror = await sharp(src).extract({ left: axis - box.x - box.w + 1, top: box.y, width: box.w, height: box.h }).flop().toBuffer();
const feather = 12;
const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${box.w}" height="${box.h}"><rect x="${feather}" y="${feather}" width="${box.w - 2 * feather}" height="${box.h - 2 * feather}" rx="7" fill="white"/></svg>`);
const feathered = await sharp(mask).blur(3).png().toBuffer();
const m2 = await sharp(mirror).ensureAlpha().composite([{ input: feathered, blend: 'dest-in' }]).png().toBuffer();
const out = await sharp(src).composite([{ input: m2, left: box.x, top: box.y }]).toBuffer();
await sharp(out).extract({ left: 740, top: 1100, width: 124, height: 132 }).resize(992, 1056, { kernel: 'nearest' }).png().toFile('reference/durga-repair-feather-8x.png');
console.log('done');

const sharp = require('sharp');
(async () => {
  const { data, info } = await sharp('reference/shri-chakra.jpg').raw().toBuffer({ resolveWithObject: true });
  const W = info.width, C = info.channels;
  const lum = (x, y) => { const i = (y * W + x) * C; return 0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]; };
  const rowProfile = (y, a, b) => { const out = []; for (let x = a; x < b; x++) out.push(`${x}:${lum(x, y) | 0}`); return out.join(' '); };
  const colProfile = (x, a, b) => { const out = []; for (let y = a; y < b; y++) out.push(`${y}:${lum(x, y) | 0}`); return out.join(' '); };
  console.log('row600 0..160:', rowProfile(600, 0, 160));
  console.log('row600 736..895:', rowProfile(600, 736, 896));
  console.log('col448 0..120:', colProfile(448, 0, 120));
  console.log('col448 1080..1199:', colProfile(448, 1080, 1200));
})();

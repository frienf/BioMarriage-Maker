const sharp = require('sharp');
(async () => {
  const { data, info } = await sharp('assets/frames/garuda.jpg').removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width;
  const px = (x, y) => { const i = (y * W + x) * 3; return [data[i], data[i + 1], data[i + 2]].join(','); };
  console.log('--- column x=834, y 348..380');
  for (let y = 348; y <= 380; y++) console.log(y, px(834, y));
  console.log('--- column x=834, y 648..686');
  for (let y = 648; y <= 686; y++) console.log(y, px(834, y));
  console.log('--- row y=514, x 628..700');
  for (let x = 628; x <= 700; x += 2) console.log(x, px(x, 514));
  console.log('--- row y=514, x 890..962');
  for (let x = 890; x <= 962; x += 2) console.log(x, px(x, 514));
})().catch(e => { console.error(e); process.exit(1); });

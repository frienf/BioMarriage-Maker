const sharp = require('sharp');
(async () => {
  const { data, info } = await sharp('assets/frames/garuda.jpg').removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height;
  const px = (x, y) => { const i = (y * W + x) * 3; return [data[i], data[i + 1], data[i + 2]]; };
  const nonField = (x, y, tol) => {
    const [r, g, b] = px(x, y);
    return Math.abs(r - 253) > tol || Math.abs(g - 250) > tol || Math.abs(b - 240) > tol;
  };
  const isFieldStrong = (x, y) => { const [r, g, b] = px(x, y); return Math.abs(r - 253) <= 10 && Math.abs(g - 250) <= 10 && Math.abs(b - 240) <= 10; };
  // For the horizontal rules: for each y in ranges, count non-field pixels across x 200..1400
  console.log('--- top rule scan (y 120..260), non-field count x 150..1438 tol 12');
  for (let y = 120; y <= 260; y += 2) {
    let c = 0; for (let x = 150; x <= 1438; x += 2) if (!isFieldStrong(x, y)) c++;
    if (c > 200) console.log(y, 'count', c);
  }
  console.log('--- bottom rule scan (y 1900..2120)');
  for (let y = 1900; y <= 2130; y += 2) {
    let c = 0; for (let x = 150; x <= 1438; x += 2) if (!isFieldStrong(x, y)) c++;
    if (c > 200) console.log(y, 'count', c);
  }
  console.log('--- left rule scan (x 60..230), non-field count y 300..1900');
  for (let x = 60; x <= 230; x += 2) {
    let c = 0; for (let y = 300; y <= 1900; y += 2) if (!isFieldStrong(x, y)) c++;
    if (c > 400) console.log(x, 'count', c);
  }
  console.log('--- right rule scan (x 1350..1530)');
  for (let x = 1350; x <= 1530; x += 2) {
    let c = 0; for (let y = 300; y <= 1900; y += 2) if (!isFieldStrong(x, y)) c++;
    if (c > 400) console.log(x, 'count', c);
  }
})().catch(e => { console.error(e); process.exit(1); });

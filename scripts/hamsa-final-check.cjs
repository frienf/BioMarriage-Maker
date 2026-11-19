const fs = require('fs');
const sharp = require('sharp');
process.env.NODE_ENV = 'production';

(async () => {
  const { TEMPLATES, templateBySlug, templateMetadata } = await import('../src/templates/catalog.ts');
  const { CHITRA_FRAMES, SHEET, slotSpacer } = await import('../src/templates/chitra-frames.ts');

  const t = templateBySlug('saraswati-hamsa');
  console.log('TEMPLATES row:', JSON.stringify(t));
  const f = CHITRA_FRAMES['saraswati-hamsa'];
  console.log('frame row:', JSON.stringify(f));
  console.log('slotSpacer:', JSON.stringify(slotSpacer(f)), '| SHEET:', SHEET.w + 'x' + SHEET.h);
  const drawOrderOk = JSON.stringify(Object.keys(CHITRA_FRAMES).slice(-1)) === '["saraswati-hamsa"]' && JSON.stringify(TEMPLATES[TEMPLATES.length - 1]).includes('saraswati-hamsa');
  console.log('row at end of map/catalogue:', drawOrderOk);
  for (const loc of ['en', 'hi', 'mr']) {
    console.log(loc, '->', JSON.stringify(templateMetadata(t, loc)));
  }
  const print = await sharp('assets/frames/saraswati-hamsa.jpg').metadata();
  const preview = await sharp('public/frames/saraswati-hamsa.jpg').metadata();
  console.log('print', print.width + 'x' + print.height, '| preview', preview.width + 'x' + preview.height);
})().catch((e) => { console.error(e); process.exit(1); });

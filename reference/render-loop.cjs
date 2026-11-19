// Kamadeva render at A4 sheet size (scaled) — overlay alignment check
const { chromium } = require('playwright');
const sharp = require('sharp');
const fs = require('fs');

(async () => {
  const origin = 'http://localhost:3000';
  const data = fs.readFileSync('reference/kamadeva-max-en.json', 'utf8');
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 900, height: 1200 }, deviceScaleFactor: 2 });
  await page.goto(`${origin}/print/debug-max/kamadeva?lang=en&data=${encodeURIComponent(data)}`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 30000 });
  await new Promise(r => setTimeout(r, 1500));
  await page.evaluate(() => { document.querySelectorAll('nextjs-portal, [data-nextjs-dev-badge]').forEach(e => e.remove()); });
  const r = await page.evaluate(() => {
    const a = document.querySelector('article');
    const rect = a.getBoundingClientRect();
    return { x: Math.round(rect.x), y: Math.round(rect.y), w: Math.round(rect.width), h: Math.round(rect.height) };
  });
  console.log('article rect (CSS):', JSON.stringify(r));
  // clip at CSS-px coords * deviceScaleFactor
  await page.screenshot({ path: 'tmp/kamadeva/render-scale2.png', clip: { x: r.x, y: r.y, width: r.w, height: r.h } });
  const meta = await sharp('tmp/kamadeva/render-scale2.png').metadata();
  console.log('render capture:', meta.width, 'x', meta.height);
  await browser.close();

  const ff = await sharp('assets/frames/kamadeva.jpg').resize(794, 1123).toBuffer();
  const rr = await sharp('tmp/kamadeva/render-scale2.png').resize(794, 1123).toBuffer();
  const [rRaw, fRaw] = await Promise.all([
    sharp(rr).raw().toBuffer({ resolveWithObject: true }),
    sharp(ff).raw().toBuffer({ resolveWithObject: true })
  ]);
  const out = Buffer.alloc(rRaw.data.length);
  for (let i = 0; i < rRaw.data.length; i++) out[i] = Math.round((rRaw.data[i] + fRaw.data[i]) / 2);
  await sharp(out, { raw: rRaw.info }).resize(595, 842).png().toFile('tmp/kamadeva/overlay-50.png');
  console.log('overlay-50 saved');
})().catch(e => { console.error(e); process.exit(1); });

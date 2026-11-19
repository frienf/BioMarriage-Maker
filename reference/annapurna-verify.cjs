const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const ORIGIN = process.env.APP_ORIGIN ?? 'http://localhost:3000';
const OUT = 'reference/annapurna-shots';
fs.mkdirSync(OUT, { recursive: true });

const svgPhoto = (w, h, hue) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue},45%,38%)"/><stop offset="1" stop-color="hsl(${hue + 40},45%,52%)"/></linearGradient></defs><rect width="${w}" height="${h}" fill="url(#g)"/><circle cx="${w / 2}" cy="${h * 0.38}" r="${Math.min(w, h) * 0.22}" fill="#F4E9D8"/><rect x="0" y="${h * 0.72}" width="${w}" height="${h * 0.28}" fill="rgba(0,0,0,0.18)"/></svg>`
  )}`;

const PHOTOS = {
  landscape: svgPhoto(600, 400, 205),
  square: svgPhoto(500, 500, 140),
  portrait: svgPhoto(480, 620, 350)
};

(async () => {
  const browser = await chromium.launch();
  try {
    for (const locale of ['en', 'hi', 'mr']) {
      const page = await browser.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 1 });
      await page.goto(`${ORIGIN}/print/sample/annapurna?lang=${locale}`, { waitUntil: 'networkidle' });
      await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 30_000 });
      const height = await page.evaluate(() => document.querySelector('article').scrollHeight);
      console.log(`sample ${locale}: scrollHeight=${height} ${height > 1123 ? 'OVER' : 'ok'}`);
      await page.screenshot({ path: path.join(OUT, `sheet-${locale}.png`) });
      await page.close();
    }

    // Photo at three aspect ratios (en), plus the landscape sample via ?photo=1:
    // the page only renders the photo slot when ?photo=1 is passed.
    for (const [name, src] of Object.entries(PHOTOS)) {
      const page = await browser.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 1 });
      await page.goto(`${ORIGIN}/print/sample/annapurna?lang=en&photo=1`, { waitUntil: 'networkidle' });
      await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 30_000 });
      await page.evaluate((s) => {
        const img = document.querySelector('[data-chitra-photo] img');
        if (img) img.src = s;
      }, src);
      await page.waitForFunction(() => {
        const img = document.querySelector('[data-chitra-photo] img');
        return img && img.complete && img.naturalWidth > 0;
      });
      await page.screenshot({ path: path.join(OUT, `photo-${name}.png`) });
      await page.close();
      console.log('photo', name, 'captured');
    }

    // 4x zoom of the slot edges for the white-hairline / bleed check (en, landscape photo).
    const page = await browser.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 4 });
    await page.goto(`${ORIGIN}/print/sample/annapurna?lang=en&photo=1`, { waitUntil: 'networkidle' });
    await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 30_000 });
    await page.screenshot({ path: path.join(OUT, 'slot-4x.png'), clip: { x: 480, y: 165, width: 210, height: 240 } });
    await page.close();
    console.log('slot-4x captured');

    // Greyscale legibility.
    const gp = await browser.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 1 });
    await gp.goto(`${ORIGIN}/print/sample/annapurna?lang=en&photo=1`, { waitUntil: 'networkidle' });
    await gp.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 30_000 });
    await gp.addStyleTag({ content: 'article{filter:grayscale(1) !important}' });
    await gp.screenshot({ path: path.join(OUT, 'sheet-greyscale.png') });
    await gp.close();
    console.log('greyscale captured');
  } finally {
    await browser.close();
  }
})().catch((error) => { console.error(error); process.exitCode = 1; });

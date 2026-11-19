const fs = require('node:fs');
const { chromium } = require('playwright');
const sharp = require('sharp');

(async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 900, height: 1400 }, deviceScaleFactor: 2 });
    // empty-state page
    const url = `${process.env.APP_ORIGIN ?? 'http://localhost:3000'}/print/sample/jagannath-dark?lang=en`;
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.waitForSelector('[data-print-ready="true"]', { state: 'attached' });
    const box = await (await page.$('article')).boundingBox();
    await page.screenshot({ path: 'reference/dark-empty.png', clip: box });
    // with-photo page
    const html = fs.readFileSync('reference/jagannath-dark-photo-en.html', 'utf8');
    await page.evaluate((content) => { document.querySelector('article').outerHTML = content; }, html);
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: 'reference/dark-photo.png', clip: box });
    // measured heights
    const h = await page.evaluate(() => document.querySelector('article').scrollHeight);
    console.log('photo page scrollHeight', h);
  } finally {
    await browser.close();
  }
})().catch((error) => { console.error(error); process.exitCode = 1; });

const fs = require('node:fs');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    for (const locale of ['en', 'hi', 'mr']) {
      for (const variant of ['max', 'longname']) {
        const url = `${process.env.APP_ORIGIN ?? 'http://localhost:3000'}/print/sample/jagannath-dark?lang=${locale}`;
        await page.goto(url, { waitUntil: 'networkidle' });
        await page.waitForSelector('[data-print-ready="true"]', { state: 'attached' });
        const html = fs.readFileSync(`reference/jagannath-dark-${variant}-${locale}.html`, 'utf8');
        await page.evaluate((content) => { document.querySelector('article').outerHTML = content; }, html);
        await page.evaluate(() => document.fonts.ready);
        const height = await page.evaluate(() => document.querySelector('article').scrollHeight);
        console.log(variant, locale, height + 'px', height > 1123 ? `OVER by ${height - 1123}px` : 'ok');
      }
    }
  } finally {
    await browser.close();
  }
})().catch((error) => { console.error(error); process.exitCode = 1; });

const { chromium } = require('playwright');
const sharp = require('sharp');

(async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 900, height: 1400 }, deviceScaleFactor: 2 });
    const url = `${process.env.APP_ORIGIN ?? 'http://localhost:3000'}/print/sample/jagannath-dark?lang=hi`;
    await page.goto(url, { waitUntil: 'networkidle' });
    await page.waitForSelector('[data-print-ready="true"]', { state: 'attached' });
    const box = await (await page.$('article')).boundingBox();
    await page.screenshot({ path: 'reference/dark-hi.png', clip: box });
    console.log('hi shot ok');
  } finally {
    await browser.close();
  }
})().catch((error) => { console.error(error); process.exitCode = 1; });

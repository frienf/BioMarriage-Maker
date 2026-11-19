const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  for (const lang of ['en', 'hi', 'mr']) {
    await page.goto(`http://localhost:3000/print/sample/shri-chakra?lang=${lang}`, { waitUntil: 'networkidle', timeout: 120000 });
    await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 60000 });
    const h = await page.evaluate(() => [...document.querySelectorAll('article')].map((a) => a.scrollHeight));
    console.log('sample', lang, 'scrollHeight', h);
  }
  await browser.close();
})().catch((e) => { console.error('ERR', e.message); process.exit(1); });

const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const minimal = { templateSlug: 'shri-chakra', docLocale: 'mr', fullName: 'अनाया शास्त्री', profileType: 'bride', dob: '1997-03-14' };
  const url = 'http://localhost:3000/print/debug-max/shri-chakra?lang=mr&data=' + encodeURIComponent(JSON.stringify(minimal));
  console.log('url len', url.length);
  await page.goto(url, { waitUntil: 'networkidle', timeout: 120000 });
  await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 60000 });
  const h = await page.evaluate(() => [...document.querySelectorAll('article')].map((a) => a.scrollHeight));
  console.log('mr minimal scrollHeight', h);
  await browser.close();
})().catch((e) => { console.error('ERR', e.message); process.exit(1); });

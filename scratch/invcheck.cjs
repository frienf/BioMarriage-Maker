const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('http://localhost:3000/print/sample/shri-chakra?lang=en', { waitUntil: 'networkidle', timeout: 120000 });
  await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 60000 });
  const info = await page.evaluate(() => {
    const inv = document.querySelector('header p[lang]');
    const name = document.querySelector('header h1');
    const kicker = [...document.querySelectorAll('header p')].map((p) => p.textContent);
    const bodyFont = getComputedStyle(document.querySelector('article')).fontFamily;
    const invFont = getComputedStyle(inv).fontFamily;
    const invSize = getComputedStyle(inv).fontSize;
    return { invocation: inv.textContent, invLang: inv.lang, invFont, invSize, nameFont: getComputedStyle(name).fontFamily, bodyFont, kickers: kicker };
  });
  console.log(JSON.stringify(info, null, 2));
  await browser.close();
})().catch((e) => { console.error('ERR', e.message); process.exit(1); });

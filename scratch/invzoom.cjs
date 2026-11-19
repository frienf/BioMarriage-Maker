const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('http://localhost:3000/print/sample/shri-chakra?lang=hi', { waitUntil: 'networkidle', timeout: 120000 });
  await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 60000 });
  const box = await page.evaluate(() => {
    const inv = document.querySelector('header p[lang]');
    const r = inv.getBoundingClientRect();
    return { x: r.x, y: r.y, w: r.width, h: r.height, text: inv.textContent };
  });
  console.log(JSON.stringify(box));
  await page.screenshot({ path: 'reference/inv-shri-chakra.png', clip: { x: Math.max(0, box.x - 30), y: Math.max(0, box.y - 15), width: box.w + 60, height: box.h + 30 } });
  await browser.close();
})().catch((e) => { console.error('ERR', e.message); process.exit(1); });

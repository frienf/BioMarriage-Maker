const { chromium } = require('playwright');
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  for (const [slug, lang] of [['durga', 'hi'], ['parvati', 'hi'], ['aditya', 'hi'], ['annapurna', 'mr']]) {
    await page.goto(`http://localhost:3000/print/sample/${slug}?lang=${lang}`, { waitUntil: 'networkidle', timeout: 120000 });
    await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 60000 });
    const box = await page.evaluate(() => {
      const inv = document.querySelector('header p[lang]');
      const r = inv.getBoundingClientRect();
      return { x: r.x, y: r.y, w: r.width, h: r.height, text: inv.textContent, font: getComputedStyle(inv).fontFamily };
    });
    console.log(slug, JSON.stringify(box));
    await page.screenshot({ path: `reference/inv-${slug}.png`, clip: { x: Math.max(0, box.x - 40), y: Math.max(0, box.y - 20), width: box.w + 80, height: box.h + 40 } });
  }
  await browser.close();
})().catch((e) => { console.error('ERR', e.message); process.exit(1); });

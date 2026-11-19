const { chromium } = require('playwright');

const ORIGIN = process.env.APP_ORIGIN ?? 'http://localhost:3000';

(async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    page.on('requestfailed', (req) => console.log('FAILED', req.url().slice(0, 140), req.failure()?.errorText));
    page.on('response', (res) => { if (res.status() >= 400) console.log('HTTP', res.status(), res.url().slice(0, 140)); });
    const slug = process.argv[2] ?? 't1-lakshmi-elephants';
    await page.goto(`${ORIGIN}/print/sample/${slug}`, { waitUntil: 'networkidle', timeout: 60_000 });
    try {
      await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 20_000 });
      console.log(slug, 'READY');
    } catch {
      const info = await page.evaluate(() => ({
        imgs: [...document.images].map((i) => ({ src: i.src.slice(0, 80), complete: i.complete, w: i.naturalWidth, h: i.naturalHeight })),
        fonts: document.fonts.status
      }));
      console.log(slug, 'NOT READY', JSON.stringify(info, null, 2));
    }
  } finally {
    await browser.close();
  }
})().catch((e) => { console.error(e); process.exitCode = 1; });

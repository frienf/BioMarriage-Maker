import { chromium } from 'playwright';

const origin = process.env.APP_ORIGIN ?? 'http://localhost:3001';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 2 });
for (const lang of ['en', 'hi', 'mr']) {
  await page.goto(`${origin}/print/sample/raghuveer?lang=${lang}`, { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-print-ready="true"]', { state: 'attached' });
  const article = page.locator('article').first();
  await article.screenshot({ path: `scratch/raghuveer/render_${lang}.png` });
  const m = await page.evaluate(() => {
    const a = document.querySelector('article');
    return a ? { w: a.clientWidth, h: a.scrollHeight } : null;
  });
  console.log(lang, JSON.stringify(m));
}
await browser.close();

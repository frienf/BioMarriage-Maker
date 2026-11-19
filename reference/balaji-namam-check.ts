/**
 * Focused fit check for the balaji-namam frame: renders the sample and a
 * maximum load in all three locales (with and without a photo) and reports
 * the article scrollHeight against A4. Temporary diagnostic only.
 */
import { chromium } from 'playwright';

const origin = process.env.APP_ORIGIN ?? 'http://localhost:3000';
const browser = await chromium.launch();
const page = await browser.newPage();

async function measure(url: string, label: string) {
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 20000 });
  const h = await page.evaluate(() =>
    [...document.querySelectorAll('article')].map((a) => ({
      scrollHeight: a.scrollHeight,
      clientHeight: a.clientHeight,
      text: (a.textContent ?? '').slice(0, 40)
    }))
  );
  console.log(label.padEnd(46), JSON.stringify(h));
}

for (const lang of ['en', 'hi', 'mr']) {
  await measure(`${origin}/print/sample/balaji-namam?lang=${lang}`, `sample/${lang}`);
  await measure(`${origin}/print/sample/balaji-namam?lang=${lang}&photo=1`, `sample+photo/${lang}`);
}

await browser.close();

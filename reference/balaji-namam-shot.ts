/**
 * Screenshot the balaji-namam sample sheet at 794x1123 for the overlay and
 * visual checks: empty state and with a photo.
 */
import { chromium } from 'playwright';

const origin = process.env.APP_ORIGIN ?? 'http://localhost:3000';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 1 });

async function shot(url: string, out: string) {
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 20000 });
  const article = await page.$('article');
  if (!article) throw new Error('no article');
  await article.screenshot({ path: out });
  console.log('wrote', out);
}

await shot(`${origin}/print/sample/balaji-namam?lang=en`, 'reference/balaji-namam-empty.png');
await shot(`${origin}/print/sample/balaji-namam?lang=en&photo=1`, 'reference/balaji-namam-photo.png');
await shot(`${origin}/print/sample/balaji-namam?lang=hi`, 'reference/balaji-namam-hi.png');

await browser.close();

import { chromium } from 'playwright';

const slug = 'jagannath-dark';
const origin = process.env.APP_ORIGIN ?? 'http://localhost:3000';
const A4_H = 1123;
const browser = await chromium.launch();
const page = await browser.newPage();
const over = [];
for (const lang of ['en', 'hi', 'mr']) {
  const id = `${slug}/${lang}`;
  await page.goto(`${origin}/print/sample/${slug}?lang=${lang}`, { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-print-ready="true"]', { state: 'attached' });
  const heights = await page.evaluate(() => [...document.querySelectorAll('article')].map((a) => a.scrollHeight));
  const worst = Math.max(...heights);
  const delta = worst - A4_H;
  if (delta > 2) over.push(`${id} (+${delta}px)`);
  console.log(`${delta > 2 ? 'OVER' : 'ok  '} ${id.padEnd(25)} ${worst}px`);
}
await browser.close();
if (over.length) { console.error(`\n${over.length} template(s) clip a full biodata: ${over.join(', ')}`); process.exit(1); }
console.log('\njagannath-dark fits a full biodata on its page in en, hi, mr.');

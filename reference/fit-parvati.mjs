import { chromium } from 'playwright';

const origin = 'http://localhost:3000';
const A4_H = 1123;

const browser = await chromium.launch();
const page = await browser.newPage();

for (const lang of ['en', 'hi', 'mr']) {
  const id = `parvati/${lang}`;
  await page.goto(`${origin}/print/sample/parvati?lang=${lang}`, { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 15000 });
  const heights = await page.evaluate(() => [...document.querySelectorAll('article')].map((a) => a.scrollHeight));
  const worst = Math.max(...heights);
  const delta = worst - A4_H;
  const flag = delta > 2 ? 'OVER' : 'ok  ';
  console.log(`${flag} ${id.padEnd(25)} ${worst}px (delta ${delta > 0 ? '+' : ''}${delta}px)`);
}

await browser.close();
console.log('\nParvati fit check complete.');

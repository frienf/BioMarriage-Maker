import { chromium } from 'playwright';
import { exec } from 'child_process';
import { promisify } from 'util';
const execAsync = promisify(exec);

const A4_H = 1123;

const browser = await chromium.launch();
const page = await browser.newPage();
const over = [];
for (const lang of ['en', 'hi', 'mr']) {
  await page.goto(`http://localhost:3002/print/sample/saraswati-vidya?lang=${lang}`, { waitUntil: 'networkidle', timeout: 120000 });
  await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 120000 });
  const worst = await page.evaluate(() => Math.max(...[...document.querySelectorAll('article')].map((a) => a.scrollHeight)));
  const delta = worst - A4_H;
  const flag = delta > 2 ? 'OVER' : 'ok  ';
  console.log(`${flag} saraswati-vidya/${lang}  ${worst}px  (delta ${delta})`);
  if (delta > 2) over.push(`saraswati-vidya/${lang} (+${delta}px)`);
}
await browser.close();
try { dev.kill(); } catch { }
if (over.length) { console.error(`\n${over.length} overflow`); process.exit(1); }
console.log('\nsaraswati-vidya fits A4 in en/hi/mr at size 14 (strategy A)');

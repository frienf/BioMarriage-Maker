/**
 * scripts/fit-check.ts with a slug filter, used to prove one template fits
 * while a pre-existing failure (t2-green-lotus 404) blocks the full catalogue
 * run. Same measurement: article.scrollHeight vs the 1123px A4 height, every
 * docLocale, +2px tolerance.
 *
 *   node reference/fit-one.cjs annapurna
 */
const { chromium } = require('playwright');

const ORIGIN = process.env.APP_ORIGIN ?? 'http://localhost:3000';
const A4_H = 1123;
const slugs = process.argv.slice(2);
if (!slugs.length) { console.error('usage: node reference/fit-one.cjs <slug>...'); process.exit(1); }

const LOCALES = ['en', 'hi', 'mr'];

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const over = [];
  try {
    for (const slug of slugs) {
      for (const lang of LOCALES) {
        const id = `${slug}/${lang}`;
        await page.goto(`${ORIGIN}/print/sample/${slug}?lang=${lang}`, { waitUntil: 'networkidle', timeout: 60_000 });
        await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 30_000 });
        const heights = await page.evaluate(() => [...document.querySelectorAll('article')].map((a) => a.scrollHeight));
        const worst = Math.max(...heights);
        const delta = worst - A4_H;
        if (delta > 2) over.push(`${id} (+${delta}px)`);
        console.log(`${delta > 2 ? 'OVER' : 'ok  '} ${id.padEnd(25)} ${worst}px`);
      }
    }
  } finally {
    await browser.close();
  }
  if (over.length) { console.error(`\n${over.length} template(s) clip a full biodata: ${over.join(', ')}`); process.exit(1); }
  console.log('\nEvery template fits a full biodata on its page.');
})().catch((e) => { console.error(e); process.exitCode = 1; });

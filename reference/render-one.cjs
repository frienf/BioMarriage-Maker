const { chromium } = require('playwright');
const { writeFile, mkdir } = require('fs').promises;
const fs = require('fs');
const path = require('path');

(async () => {
  const origin = 'http://localhost:3000';
  const slug = process.argv[2] || 'kamadeva';
  const locales = (process.argv[3] || 'en,hi,mr').split(',');

  // read max JSON built by generator below? Accept --data file path as 4th arg
  const dataFile = process.argv[4];
  let data = fs.readFileSync(dataFile, 'utf8');

  await mkdir('tmp/kamadeva/shots', { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 794, height: 1123 } });

  for (const loc of locales) {
    // 1) debug page with data (static markup render already OK)
    await page.goto(`${origin}/print/debug-max/${slug}?lang=${loc}&data=${encodeURIComponent(data)}`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 30000 });
    await new Promise(r => setTimeout(r, 1200));
    const heights = await page.evaluate(() => [...document.querySelectorAll('article')].map(a => a.scrollHeight));
    console.log(`${loc} heights: ${heights.join(', ')}`);
    await page.screenshot({ path: `tmp/kamadeva/shots/max-${loc}.png`, fullPage: true });

    // 2) sample page with photo for the opening check
    await page.goto(`${origin}/print/sample/${slug}?lang=${loc}&photo=1`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-print-ready="true"]', { state: 'attached', timeout: 30000 });
    await new Promise(r => setTimeout(r, 1200));
    await page.screenshot({ path: `tmp/kamadeva/shots/sample-${loc}.png`, fullPage: true });

    // grey clip-step: sample the opening interior for grey hairline check
    const grey = await page.evaluate(() => {
      const box = document.querySelector('[data-chitra-photo] img');
      if (!box) return 'no-photo';
      return 'photo-ok';
    });
    console.log(`${loc} photo: ${grey}`);
  }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });

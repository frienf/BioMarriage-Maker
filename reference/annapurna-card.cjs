const path = require('node:path');
const fs = require('node:fs');
const { chromium } = require('playwright');

const ORIGIN = process.env.APP_ORIGIN ?? 'http://localhost:3000';
const OUT = 'reference/annapurna-shots';

(async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ viewport: { width: 1600, height: 1200 }, deviceScaleFactor: 1 });
    await page.goto(`${ORIGIN}/en/templates?collection=devotional`, { waitUntil: 'networkidle', timeout: 60_000 });
    const link = page.locator('a[href$="/templates/annapurna"]').first();
    await link.waitFor({ timeout: 30_000 });
    await link.scrollIntoViewIfNeeded();
    await page.waitForTimeout(400);
    await link.screenshot({ path: path.join(OUT, 'gallery-card.png') });
    console.log('card captured');
    await page.close();
  } finally {
    await browser.close();
  }
})().catch((e) => { console.error(e); process.exitCode = 1; });

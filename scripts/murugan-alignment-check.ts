/** Verify the sample text clears the Murugan figure and portrait moulding. */
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1000, height: 1300 } });
  const origin = process.env.APP_ORIGIN ?? 'http://localhost:3000';
  await page.goto(`${origin}/print/sample/murugan-vel?lang=en&galleryPhoto=1`, { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-print-ready="true"]', { state: 'attached' });
  const result = await page.evaluate(() => {
    const sheet = document.querySelector('article')!.getBoundingClientRect();
    const head = document.querySelector('[data-chitra-head]')!.getBoundingClientRect();
    const body = document.querySelector('[data-chitra-body]')!.getBoundingClientRect();
    return { size: [sheet.width, sheet.height], head: head.top - sheet.top, body: body.top - sheet.top };
  });
  assert.deepEqual(result.size, [794, 1123]);
  assert.ok(result.head >= 290, `header overlaps the figure: ${result.head}`);
  assert.ok(result.body >= 390, `body overlaps the portrait moulding: ${result.body}`);
} finally {
  await browser.close();
}

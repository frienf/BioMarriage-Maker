/** Run against a development server to verify the portrait and heading placement. */
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1000, height: 1300 } });
  const origin = process.env.APP_ORIGIN ?? 'http://localhost:3000';
  await page.goto(`${origin}/print/sample/t4-stone-arch?lang=en&galleryPhoto=1`, { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-print-ready="true"]', { state: 'attached' });
  const dimensions = await page.evaluate(() => {
    const sheet = document.querySelector('article')!.getBoundingClientRect();
    const holder = document.querySelector('article figure')!.getBoundingClientRect();
    const heading = document.querySelector('article h1')!.getBoundingClientRect();
    return { sheet: [sheet.width, sheet.height], x: holder.left - sheet.left, y: holder.top - sheet.top,
      width: holder.width, height: holder.height, headingTop: heading.top - sheet.top };
  });
  assert.deepEqual(dimensions.sheet, [794, 1123], 'styles must load before measuring');
  assert.deepEqual([dimensions.x, dimensions.y, dimensions.width, dimensions.height], [514, 126, 157, 245], 'portrait should fill the drawn opening');
  assert.ok(dimensions.headingTop >= 430, 'heading should clear the stone frame');
  const text = await page.locator('article').innerText();
  assert.ok(text.includes('Family details'), 'family section must not be omitted');
  assert.ok(text.includes('Horoscope'), 'horoscope section must not be omitted');
  assert.ok(text.includes('Expectations'), 'expectations section must not be omitted');
} finally {
  await browser.close();
}

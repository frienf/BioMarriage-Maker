/** Run against a development server to check review of the existing two-page template. */
import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { emptyBiodata } from '../src/lib/biodata.ts';

const origin = process.env.APP_ORIGIN ?? 'http://localhost:3000';
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.route('**/checkout.razorpay.com/**', (route) => route.fulfill({ status: 200, contentType: 'application/javascript', body: 'window.Razorpay = function () {};' }));
  const data = { ...emptyBiodata('ganesh-mangal', 'en'), fullName: 'Sample Person', dob: '1995-01-01', phone: '9800000010' };
  await page.addInitScript((draft) => localStorage.setItem('biodata-maker.draft.v1', JSON.stringify({ savedAt: Date.now(), data: draft })), data);
  await page.goto(`${origin}/en/review`, { waitUntil: 'networkidle' });
  await page.waitForSelector('article');
  assert.equal(await page.locator('article').count(), 2, 'review must display both pages');
  const second = page.locator('article').nth(1);
  assert.equal(await second.evaluate((el) => el.scrollHeight), 1123);
  await page.locator('input[type="checkbox"]').check();
  await page.waitForFunction(() => !(document.querySelector('button.btn-primary.btn-lg') as HTMLButtonElement | null)?.disabled);
  await second.evaluate((el) => {
    const extra = document.createElement('p');
    extra.textContent = 'Long content '.repeat(2000);
    el.appendChild(extra);
  });
  await page.waitForFunction(() => {
    const articles = document.querySelectorAll('article');
    return articles.length === 2 && articles[1].scrollHeight > 1125 && document.body.textContent?.includes('The details do not fit on the available pages.');
  });
  assert.ok(await page.locator('button.btn-primary').isDisabled(), 'payment must be blocked when page two overflows');
} finally {
  await browser.close();
}

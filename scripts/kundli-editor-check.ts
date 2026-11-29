import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const origin = process.env.APP_ORIGIN ?? 'http://localhost:3000';
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 360, height: 900 } });

try {
  await page.goto(`${origin}/en/editor?template=kumkum&sample=1`, { waitUntil: 'domcontentloaded', timeout: 30_000 });
  await page.evaluate(() => localStorage.clear());
  await page.reload({ waitUntil: 'domcontentloaded', timeout: 30_000 });

  await page.locator('[data-editor-hydrated="true"]').waitFor({ state: 'visible' });
  await page.getByRole('button', { name: /kundali/i }).click();
  await page.getByRole('heading', { name: 'Kundali (optional)', exact: true }).waitFor({ state: 'visible' });
  const add = page.locator('[data-kundli-editor] input[type="checkbox"]');
  await add.waitFor({ state: 'visible' });
  assert.equal(await add.isVisible(), true, 'manual Kundli opt-in is visible');
  await add.check();
  await page.locator('#kundli-mode-manual').check();

  const houses = page.locator('[data-kundli-house]');
  assert.equal(await houses.count(), 12, 'manual editor exposes twelve houses');
  const firstHouse = await houses.first().boundingBox();
  assert.ok(firstHouse && firstHouse.height >= 48, 'house controls meet the touch target');
  assert.equal(
    await houses.evaluateAll((buttons) => buttons.every((button) => (button as HTMLButtonElement).tabIndex === 0)),
    true,
    'house controls are keyboard reachable'
  );
  await houses.first().focus();
  assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('data-kundli-house')), '1', 'house control accepts keyboard focus');
  const chartName = await page.locator('[data-kundli-editor] svg').first().getAttribute('aria-label');
  assert.match(chartName ?? '', /Sun Aries, Moon Cancer/, 'preview announces the sample placements');

  await page.waitForTimeout(700);
  await page.reload({ waitUntil: 'domcontentloaded', timeout: 30_000 });
  await page.locator('[data-editor-hydrated="true"]').waitFor({ state: 'visible' });
  await page.getByRole('button', { name: /kundali/i }).click();
  await page.getByRole('heading', { name: 'Kundali (optional)', exact: true }).waitFor({ state: 'visible' });
  const persistedAdd = page.locator('[data-kundli-editor] input[type="checkbox"]');
  await persistedAdd.waitFor({ state: 'visible' });
  assert.equal(await persistedAdd.isChecked(), true, 'Kundali opt-in persists in the draft');

  await page.goto(`${origin}/en/review`, { waitUntil: 'domcontentloaded', timeout: 30_000 });
  await page.getByRole('heading', { name: /what you are buying/i }).waitFor({ state: 'visible' });
  assert.equal(await page.getByText('Optional Kundali page', { exact: true }).isVisible(), true, 'review shows the Kundali add-on');
  const reviewText = await page.locator('body').innerText();
  assert.match(reviewText, /₹29/, 'review shows the Kundali add-on price');
  assert.match(reviewText, /₹78/, 'review shows the total price');

  console.log('Kundli editor manual path passed');
} finally {
  await browser.close();
}

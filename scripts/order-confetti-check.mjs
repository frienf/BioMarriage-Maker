// Run against an isolated development server with an OrderPanel fixture at /en/confetti-fixture.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const origin = process.env.APP_ORIGIN ?? 'http://localhost:3016';
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 375, height: 844 } });
  let downloads = 0;
  await page.route('**/api/download/fixture-token', route => {
    downloads++;
    return route.fulfill({ status: 200, contentType: 'application/pdf', headers: { 'content-disposition': 'attachment; filename="test.pdf"' }, body: 'test' });
  });
  await page.goto(`${origin}/en/confetti-fixture`, { waitUntil: 'networkidle', timeout: 90000 });
  const celebrate = page.getByRole('button', { name: 'Celebrate' });
  await celebrate.waitFor();
  const buttonBox = await celebrate.boundingBox();
  await page.mouse.move(buttonBox.x + buttonBox.width / 2, buttonBox.y + buttonBox.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(120);
  assert.notEqual(await celebrate.evaluate(el => getComputedStyle(el).transform), 'none', 'button gives spring press feedback');
  await page.mouse.move(0, 0);
  await page.mouse.up();
  await celebrate.focus();
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('.order-confetti i').count(), 24, 'keyboard activation creates a burst');
  await page.waitForTimeout(250);
  assert.ok(await page.locator('.order-confetti i').first().evaluate(el => Number(getComputedStyle(el).opacity) > 0.2), 'particles are visible during the burst');
  if (process.env.UI_SCREENSHOTS_DIR) await page.screenshot({ path: `${process.env.UI_SCREENSHOTS_DIR}/order-confetti-mobile.png` });
  const firstParticle = await page.locator('.order-confetti i').first().elementHandle();
  await celebrate.click();
  assert.equal(await page.locator('.order-confetti i').count(), 24, 'replaying replaces rather than accumulates particles');
  assert.equal(await firstParticle.evaluate(el => el.isConnected), false, 'replaying starts a new animation');
  await page.waitForSelector('.order-confetti i', { state: 'detached', timeout: 5000 });
  const download = page.getByRole('link', { name: /download/i });
  assert.equal(await download.getAttribute('href'), '/api/download/fixture-token');
  await Promise.all([page.waitForEvent('download'), download.click()]);
  assert.equal(downloads, 1);
  assert.equal(await page.locator('.order-confetti i').count(), 24, 'download attempt creates a burst');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForSelector('.order-confetti i', { state: 'detached', timeout: 5000 });
  await celebrate.click();
  assert.equal(await page.locator('.order-confetti i').count(), 0, 'reduced motion suppresses particles');
  if (process.env.UI_SCREENSHOTS_DIR) await page.screenshot({ path: `${process.env.UI_SCREENSHOTS_DIR}/order-confetti-reduced.png` });
  for (const status of ['awaiting_payment', 'failed', 'refunded']) {
    await page.goto(`${origin}/en/confetti-fixture?status=${status}`, { waitUntil: 'domcontentloaded', timeout: 90000 });
    assert.equal(await page.getByRole('button', { name: 'Celebrate' }).count(), 0);
  }
  const staticPage = await browser.newPage({ javaScriptEnabled: false });
  await staticPage.goto(`${origin}/en/confetti-fixture`, { waitUntil: 'domcontentloaded', timeout: 90000 });
  assert.equal(await staticPage.getByRole('link', { name: /download/i }).getAttribute('href'), '/api/download/fixture-token');
  assert.equal(await staticPage.getByRole('button', { name: 'Celebrate' }).count(), 0);
  await staticPage.close();
  console.log('Order confetti: activation, replay, download, reduced motion, cleanup, order states and no-JavaScript link passed.');
} finally {
  await browser.close();
}

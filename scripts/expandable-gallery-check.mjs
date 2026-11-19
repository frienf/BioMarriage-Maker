import assert from 'node:assert/strict';
import { join } from 'node:path';
import { chromium } from 'playwright';

const origin = process.env.APP_ORIGIN ?? 'http://localhost:3011';
const url = `${origin}/en/templates?q=Kumkum`;
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
  const card = page.locator('main .grid-cards a').first();
  const href = await card.getAttribute('href');
  await card.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog');
  await dialog.waitFor({ state: 'visible', timeout: 10000 });
  assert.ok(page.url().includes('?q=Kumkum'), 'opening preserves filter URL');
  assert.ok(await dialog.locator('article').isVisible(), 'full template preview is visible');
  assert.equal(await dialog.locator('a.btn-primary').getAttribute('href'), href, 'detail link preserves destination');
  assert.ok(await dialog.evaluate((el) => el.contains(document.activeElement)), 'focus enters dialog');
  await page.keyboard.press('Tab');
  assert.ok(await dialog.evaluate((el) => el.contains(document.activeElement)), 'keyboard focus stays in dialog');
  if (process.env.UI_SCREENSHOTS_DIR) await page.screenshot({ path: join(process.env.UI_SCREENSHOTS_DIR, 'gallery-dialog-desktop.png') });
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  assert.ok(await card.evaluate((el) => document.activeElement === el), 'focus returns to card');
  await card.click();
  await dialog.waitFor({ state: 'visible' });
  await dialog.getByRole('button', { name: /close/i }).click();
  await dialog.waitFor({ state: 'hidden' });

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await card.click();
  await dialog.waitFor({ state: 'visible' });
  const reducedStyle = await dialog.locator('.template-dialog-card').evaluate((el) => ({ opacity: getComputedStyle(el).opacity, transform: getComputedStyle(el).transform }));
  assert.equal(reducedStyle.opacity, '1', 'reduced motion displays the card immediately');
  assert.equal(reducedStyle.transform, 'none', 'reduced motion disables layout movement');
  if (process.env.UI_SCREENSHOTS_DIR) await page.screenshot({ path: join(process.env.UI_SCREENSHOTS_DIR, 'gallery-dialog-reduced.png') });
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  await card.click();
  await dialog.waitFor({ state: 'visible' });
  await dialog.locator('a.btn-primary').click();
  await page.waitForURL('**/templates/kumkum');
  assert.ok(new URL(page.url()).pathname.endsWith('/templates/kumkum'), 'detail action navigates');
  await page.close();

  const mobile = await browser.newPage({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true });
  await mobile.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
  await mobile.locator('main .grid-cards a').first().click();
  const mobileDialog = mobile.getByRole('dialog');
  await mobileDialog.waitFor({ state: 'visible' });
  assert.ok(await mobileDialog.evaluate((el) => el.getBoundingClientRect().width <= innerWidth), 'dialog fits phone width');
  assert.ok(await mobileDialog.locator('a.btn-primary').isVisible(), 'phone exposes detail action');
  if (process.env.UI_SCREENSHOTS_DIR) await mobile.screenshot({ path: join(process.env.UI_SCREENSHOTS_DIR, 'gallery-dialog-mobile.png') });
  await mobile.close();

  const noJs = await browser.newContext({ javaScriptEnabled: false });
  const staticPage = await noJs.newPage();
  await staticPage.goto(url, { waitUntil: 'domcontentloaded' });
  await staticPage.locator('main .grid-cards a').first().click();
  assert.ok(new URL(staticPage.url()).pathname.endsWith('/templates/kumkum'), 'card navigates without JavaScript');
  await noJs.close();
  console.log('Gallery dialog: keyboard, focus, filters, detail link, reduced motion, mobile and no-JavaScript checks passed.');
} finally {
  await browser.close();
}

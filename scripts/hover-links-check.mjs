import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { join } from 'node:path';

const origin = process.env.APP_ORIGIN ?? 'http://localhost:3011';
const browser = await chromium.launch();
const expected = ['kumkum', 'ganesh-mangal', 'akash', 'saral'];
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' });
  await page.goto(`${origin}/en`, { waitUntil: 'domcontentloaded' });
  const list = page.locator('[data-style-list]');
  await list.waitFor({ timeout: 15000 });
  const links = list.locator('a');
  assert.equal(await links.count(), 4);
  for (let i = 0; i < expected.length; i++) assert.ok((await links.nth(i).getAttribute('href')).endsWith(`/templates/${expected[i]}`));
  await links.first().scrollIntoViewIfNeeded();
  await links.first().hover({ position: { x: 40, y: 30 } });
  const follower = page.locator('[data-style-follower]');
  await follower.waitFor({ state: 'visible' });
  assert.equal(await follower.getAttribute('data-template'), expected[0]);
  const before = await follower.boundingBox();
  await page.mouse.move(before.x + 120, before.y + 30, { steps: 5 });
  await page.waitForTimeout(400);
  const after = await follower.boundingBox();
  assert.ok(Math.abs(after.x - before.x) > 5, 'preview follows mouse');
  for (const copy of await list.locator('.style-link-copy').all()) {
    const box = await copy.boundingBox();
    assert.ok(after.x >= box.x + box.width || after.x + after.width <= box.x || after.y >= box.y + box.height || after.y + after.height <= box.y, 'preview does not cover link text');
  }
  if (process.env.UI_SCREENSHOTS_DIR) await page.screenshot({ path: join(process.env.UI_SCREENSHOTS_DIR, 'hover-links-desktop.png') });
  const linkBox = await links.first().boundingBox();
  await page.mouse.move(linkBox.x + 40, linkBox.y + 30);
  await page.waitForTimeout(40);
  await page.mouse.move(linkBox.x + 900, linkBox.y + 30);
  await page.waitForTimeout(60);
  const rotation = await follower.evaluate((el) => new DOMMatrix(getComputedStyle(el).transform).b);
  assert.ok(Math.abs(rotation) > 0.001, `preview tilts while moving: ${rotation}`);
  await links.nth(1).hover();
  assert.equal(await follower.getAttribute('data-template'), expected[1], 'preview switches with the link');
  await links.nth(1).focus();
  assert.ok(await links.nth(1).locator('[data-style-thumbnail]').isVisible(), 'keyboard focus displays preview');
  assert.equal(await follower.count(), 0, 'keyboard focus dismisses pointer preview');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await links.first().hover();
  assert.equal(await follower.isVisible(), false, 'reduced motion hides moving preview');
  assert.ok(await links.first().locator('[data-style-thumbnail]').isVisible(), 'reduced motion retains static preview');
  if (process.env.UI_SCREENSHOTS_DIR) await page.screenshot({ path: join(process.env.UI_SCREENSHOTS_DIR, 'hover-links-reduced.png') });
  await page.close();

  const touch = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const phone = await touch.newPage();
  await phone.goto(`${origin}/en`, { waitUntil: 'domcontentloaded' });
  assert.equal(await phone.locator('[data-style-thumbnail]:visible').count(), 4, 'touch shows static previews');
  assert.ok(await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'phone does not overflow');
  if (process.env.UI_SCREENSHOTS_DIR) {
    await phone.locator('[data-style-list]').scrollIntoViewIfNeeded();
    await phone.screenshot({ path: join(process.env.UI_SCREENSHOTS_DIR, 'hover-links-mobile.png') });
  }
  await touch.close();

  const staticContext = await browser.newContext({ javaScriptEnabled: false });
  const staticPage = await staticContext.newPage();
  await staticPage.goto(`${origin}/en`, { waitUntil: 'domcontentloaded' });
  assert.equal(await staticPage.locator('[data-style-list] a').count(), 4, 'links work without JavaScript');
  await staticPage.locator('[data-style-list] a').first().click();
  assert.ok(new URL(staticPage.url()).pathname.endsWith('/templates/kumkum'), 'link navigates without JavaScript');
  await staticContext.close();
  console.log('Hover links: destinations, follower, focus, reduced motion, touch and no-JavaScript checks passed.');
} finally {
  await browser.close();
}

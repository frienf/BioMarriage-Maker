import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const origin = process.env.APP_ORIGIN || 'http://localhost:3000';
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(`${origin}/en`, { waitUntil: 'networkidle' });
  assert.ok(await page.locator('#hero-title').isVisible());
  await page.evaluate(() => scrollTo(0, document.querySelector('#lang-title').getBoundingClientRect().top + scrollY - innerHeight + 120));
  await page.waitForFunction(() => document.querySelector('#lang-title').getAnimations().some(animation => animation.playState === 'running'), null, { timeout: 2000 });
  await page.waitForTimeout(800);
  assert.equal(await page.locator('#lang-title').evaluate(el => getComputedStyle(el).opacity), '1');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.evaluate(() => scrollTo(0, document.querySelector('#price-title').getBoundingClientRect().top + scrollY - innerHeight + 120));
  await page.waitForTimeout(300);
  assert.equal(await page.locator('#price-title').evaluate(el => el.getAnimations().length), 0);
  assert.equal(await page.locator('#price-title').evaluate(el => getComputedStyle(el).opacity), '1');
  const noJs = await browser.newPage({ javaScriptEnabled: false });
  await noJs.goto(`${origin}/en`, { waitUntil: 'domcontentloaded' });
  assert.equal(await noJs.locator('#lang-title').evaluate(el => getComputedStyle(el).opacity), '1');
  const noObserver = await browser.newPage();
  await noObserver.addInitScript(() => { delete window.IntersectionObserver; });
  await noObserver.goto(`${origin}/en`, { waitUntil: 'domcontentloaded' });
  assert.equal(await noObserver.locator('#lang-title').evaluate(el => getComputedStyle(el).opacity), '1');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.reload({ waitUntil: 'networkidle' });
  await page.evaluate(() => document.querySelector('#price-title').scrollIntoView());
  await page.waitForFunction(() => [...document.querySelectorAll('section[aria-labelledby="price-title"] .card')].every(el => el.classList.contains('scroll-arrived')));
  const cardDelays = await page.locator('section[aria-labelledby="price-title"] .card').evaluateAll(cards => cards.map(card => getComputedStyle(card).animationDelay));
  assert.deepEqual(cardDelays, ['0s', '0.06s', '0.12s'], 'pricing card entrances follow their grid order');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await page.evaluate(() => scrollTo(0, 0));
  await page.reload({ waitUntil: 'networkidle' });
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('href')), '#main');
  await page.keyboard.press('Enter');
  assert.equal(new URL(page.url()).hash, '#main');
  await page.reload({ waitUntil: 'networkidle' });
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  assert.ok(await page.evaluate(() => { const rect = document.activeElement.getBoundingClientRect(); return rect.right > 0 && rect.left < innerWidth; }), 'the second keyboard focus target is on screen');
  for (let i = 0; i < 5; i++) {
    await page.locator('nav[aria-label="Main"] a[href="/en/pricing"]').click();
    await page.waitForURL('**/en/pricing');
    await page.goBack({ waitUntil: 'domcontentloaded' });
    assert.ok(await page.locator('#hero-title').isVisible());
  }
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  console.log('Scroll reveals run on entry and remain visible with reduced motion and JavaScript disabled.');
} finally {
  await browser.close();
}

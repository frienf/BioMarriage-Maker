import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const origin = process.env.APP_ORIGIN ?? 'http://localhost:3011';
const browser = await chromium.launch();
const errors = [];
const check = async (name, fn) => {
  try { await fn(); console.log(`PASS ${name}`); }
  catch (error) { errors.push(`${name}: ${error.message}`); console.error(`FAIL ${name}: ${error.message}`); }
};

try {
  const context = await browser.newContext({ viewport: { width: 375, height: 844 } });
  const page = await context.newPage();
  await page.route('**/checkout.razorpay.com/**', (route) => route.fulfill({ status: 200, body: '' }));
  for (const locale of ['en', 'hi', 'mr']) {
    await page.goto(`${origin}/${locale}/templates/kumkum`, { waitUntil: 'domcontentloaded' });
    await check(`${locale} detail fits phone`, async () => {
      const sizes = await page.locator('.sheet-frame').first().evaluate((el) => ({ width: el.getBoundingClientRect().width, parent: el.parentElement.getBoundingClientRect().width, scroll: document.documentElement.scrollWidth }));
      assert.ok(sizes.width <= sizes.parent + 1 && sizes.scroll <= 376, JSON.stringify(sizes));
    });
  }
  await page.goto(`${origin}/en/editor?template=kumkum&sample=1`, { waitUntil: 'domcontentloaded' });
  await page.locator('.sheet-frame').first().waitFor();
  await page.waitForFunction(() => localStorage.getItem('biodata-maker.draft.v1'));
  await check('editor preview fits phone', async () => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= 376)));
  await check('preview scales with its container', async () => {
    const frame = page.locator('.sheet-frame').first();
    const mobile = await frame.boundingBox();
    const artwork = await frame.locator('article').boundingBox();
    assert.ok(Math.abs(mobile.width - artwork.width) < 2, `frame ${mobile.width}, artwork ${artwork.width}`);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.waitForFunction(() => document.querySelector('.sheet-frame').getBoundingClientRect().width > 400);
    const desktop = await frame.boundingBox();
    assert.ok(desktop.width > mobile.width && desktop.width <= 445, JSON.stringify({ mobile, desktop }));
    await page.setViewportSize({ width: 375, height: 844 });
  });
  await page.goto(`${origin}/en/review`, { waitUntil: 'domcontentloaded' });
  await page.locator('.sheet-frame').first().waitFor();
  await check('review preview fits phone', async () => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= 376)));
  const noJs = await browser.newContext({ javaScriptEnabled: false });
  const staticPage = await noJs.newPage();
  await staticPage.goto(`${origin}/en`, { waitUntil: 'domcontentloaded' });
  await check('homepage headline visible without JavaScript', async () => {
    const opacity = await staticPage.locator('#hero-title').evaluate((el) => { let e = el; while (e) { if (getComputedStyle(e).opacity === '0') return 0; e = e.parentElement; } return 1; });
    assert.equal(opacity, 1);
  });
  await staticPage.setViewportSize({ width: 375, height: 844 });
  await staticPage.goto(`${origin}/en/templates/kumkum`, { waitUntil: 'domcontentloaded' });
  await check('template artwork fits without JavaScript', async () => {
    const frame = staticPage.locator('.sheet-frame').first();
    const box = await frame.boundingBox();
    const artwork = await frame.locator('article').boundingBox();
    assert.ok(Math.abs(box.width - artwork.width) < 2, `frame ${box.width}, artwork ${artwork.width}`);
  });
  await noJs.close();
  await page.goto(`${origin}/en`, { waitUntil: 'domcontentloaded' });
  await check('homepage primary action has sufficient contrast', async () => {
    const ratio = await page.locator('.hero a.btn-accent').first().evaluate((el) => {
      const luminance = (value) => {
        const rgb = value.match(/\d+/g).slice(0, 3).map(Number).map((x) => { const s = x / 255; return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
        return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
      };
      const style = getComputedStyle(el);
      const values = [luminance(style.color), luminance(style.backgroundColor)].sort((a, b) => b - a);
      return (values[0] + 0.05) / (values[1] + 0.05);
    });
    assert.ok(ratio >= 4.5, `contrast ${ratio}`);
  });
  await page.goto(`${origin}/en/pricing`, { waitUntil: 'domcontentloaded' });
  await check('pricing action names its destination', async () => assert.match(await page.locator('main a.btn').last().innerText(), /templates/i));
  await check('pricing tier descriptions stay concise', async () => assert.ok(await page.locator('main .card').nth(1).innerText().then((text) => text.length < 300)));
  await context.close();
} finally {
  await browser.close();
}
assert.deepEqual(errors, [], errors.join('\n'));

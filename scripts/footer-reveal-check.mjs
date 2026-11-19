import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// For the short-page check, put scripts/fixtures/footer-short-page.tsx at
// src/app/[locale]/footer-short-fixture/page.tsx in the isolated test copy.

const origin = process.env.APP_ORIGIN ?? 'http://localhost:3019';
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  for (const path of ['/en', '/en/pricing', '/hi/faq']) {
    await page.goto(`${origin}${path}`, { waitUntil: 'networkidle', timeout: 120000 });
    const wrap = page.locator('.footer-reveal');
    const footer = page.locator('.footer-reveal > footer');
    await wrap.waitFor();
    await page.waitForFunction(() => document.body.classList.contains('footer-reveal-active'));
    const height = await footer.evaluate(el => el.getBoundingClientRect().height);
    const maxScroll = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    await page.evaluate(y => scrollTo(0, y), maxScroll - height * 0.75);
    await page.waitForTimeout(200);
    const before = Number(await wrap.evaluate(el => getComputedStyle(el).opacity));
    assert.equal(await wrap.evaluate(el => getComputedStyle(el).position), 'sticky');
    const rect = await wrap.boundingBox();
    assert.ok(Math.abs(rect.y + rect.height - 900) < 2, 'footer stays at the viewport bottom during reveal');
    if (process.env.UI_SCREENSHOTS_DIR && path === '/en') await page.screenshot({ path: `${process.env.UI_SCREENSHOTS_DIR}/footer-reveal-mid.png` });
    await page.evaluate(y => scrollTo(0, y), maxScroll);
    await page.waitForTimeout(200);
    const after = Number(await wrap.evaluate(el => getComputedStyle(el).opacity));
    assert.ok(after > before + 0.3 && after > 0.98, `footer fades in: ${before} -> ${after}`);
    assert.ok(await footer.locator('a').first().evaluate(el => { const r = el.getBoundingClientRect(); const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return !!hit && el.contains(hit); }), 'footer link is not covered by another layer');
    if (process.env.UI_SCREENSHOTS_DIR && path === '/en') await page.screenshot({ path: `${process.env.UI_SCREENSHOTS_DIR}/footer-reveal-end.png` });
    await page.evaluate(y => scrollTo(0, y), maxScroll - height * 0.75);
    await page.waitForTimeout(200);
    assert.ok(Number(await wrap.evaluate(el => getComputedStyle(el).opacity)) < after - 0.3, 'scrolling up reverses the fade');
    await page.evaluate(y => scrollTo(0, y), maxScroll - height - 250);
    await footer.locator('a').first().focus();
    assert.equal(Number(await wrap.evaluate(el => getComputedStyle(el).opacity)), 1, 'keyboard focus reveals the footer');
    await page.waitForFunction(() => {
      const el = document.querySelector('.footer-reveal footer a');
      const r = el.getBoundingClientRect();
      const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
      return !!hit && el.contains(hit);
    }, null, { timeout: 5000 });
  }
  await page.keyboard.press('Enter');
  await page.waitForURL('**/hi/templates', { timeout: 30000 });
  await page.setViewportSize({ width: 1440, height: 400 });
  await page.waitForFunction(() => !document.body.classList.contains('footer-reveal-active'));
  assert.equal(await page.locator('.footer-reveal').evaluate(el => getComputedStyle(el).position), 'static', 'resizing to a short viewport disables sticky layout');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForFunction(() => document.body.classList.contains('footer-reveal-active'));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.waitForFunction(() => !document.body.classList.contains('footer-reveal-active'));
  assert.equal(await page.locator('.footer-reveal').evaluate(el => getComputedStyle(el).position), 'static');
  assert.equal(Number(await page.locator('.footer-reveal').evaluate(el => getComputedStyle(el).opacity)), 1);
  if (process.env.UI_SCREENSHOTS_DIR) { await page.locator('.footer-reveal').scrollIntoViewIfNeeded(); await page.screenshot({ path: `${process.env.UI_SCREENSHOTS_DIR}/footer-reveal-reduced.png` }); }
  await page.close();

  const mobile = await browser.newPage({ viewport: { width: 375, height: 550 } });
  await mobile.goto(`${origin}/mr/templates`, { waitUntil: 'networkidle', timeout: 120000 });
  const mobileFooter = mobile.locator('.footer-reveal > footer');
  assert.ok(await mobileFooter.evaluate(el => el.getBoundingClientRect().height) > 550, 'fixture exercises tall footer fallback');
  assert.equal(await mobile.locator('.footer-reveal').evaluate(el => getComputedStyle(el).position), 'static');
  for (const link of await mobileFooter.locator('a').all()) {
    await link.scrollIntoViewIfNeeded();
    assert.ok(await link.isVisible());
  }
  if (process.env.UI_SCREENSHOTS_DIR) await mobile.screenshot({ path: `${process.env.UI_SCREENSHOTS_DIR}/footer-reveal-mobile.png` });
  await mobile.close();

  const staticPage = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 375, height: 844 } });
  await staticPage.goto(`${origin}/en`, { waitUntil: 'domcontentloaded', timeout: 120000 });
  assert.equal(await staticPage.locator('.footer-reveal').evaluate(el => getComputedStyle(el).position), 'static');
  assert.equal(Number(await staticPage.locator('.footer-reveal').evaluate(el => getComputedStyle(el).opacity)), 1);
  assert.ok(await staticPage.locator('.footer-reveal footer a').first().isVisible());
  await staticPage.close();
  const shortPage = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  await shortPage.goto(`${origin}/en/footer-short-fixture`, { waitUntil: 'networkidle', timeout: 120000 });
  await shortPage.locator('.footer-reveal').waitFor();
  await shortPage.waitForTimeout(500);
  assert.ok(await shortPage.evaluate(() => document.documentElement.scrollHeight <= innerHeight), 'fixture has no scrolling');
  assert.equal(Number(await shortPage.locator('.footer-reveal').evaluate(el => getComputedStyle(el).opacity)), 1, 'footer stays visible when no scrolling is possible');
  assert.equal(await shortPage.locator('.footer-reveal').evaluate(el => getComputedStyle(el).position), 'static');
  await shortPage.close();
  console.log('Footer reveal: scroll, focus, tall mobile, reduced motion, no JavaScript and representative routes passed.');
} finally { await browser.close(); }

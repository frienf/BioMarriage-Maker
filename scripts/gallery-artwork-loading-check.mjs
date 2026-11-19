import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const origin = process.env.APP_ORIGIN ?? 'http://localhost:3000';
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(`${origin}/en/templates`, { waitUntil: 'load', timeout: 120000 });
  const frames = page.locator('main .grid-cards article img[src^="/frames/"]');
  assert.ok(await frames.count() > 1, 'gallery contains frame artwork');
  assert.equal(await frames.last().getAttribute('loading'), 'lazy', 'gallery frame artwork loads lazily');
  const rebuiltArtwork = page.locator('main .grid-cards article img[src^="/Design Template/"]');
  assert.ok(await rebuiltArtwork.count() > 0, 'gallery contains rebuilt template artwork');
  assert.equal(await rebuiltArtwork.last().getAttribute('loading'), 'lazy', 'rebuilt gallery artwork loads lazily');
  await frames.last().scrollIntoViewIfNeeded();
  await frames.last().evaluate((img) => img.decode());
  assert.ok(await frames.last().evaluate((img) => img.naturalWidth > 0), 'offscreen frame loads after scrolling');
  await rebuiltArtwork.last().scrollIntoViewIfNeeded();
  await rebuiltArtwork.last().evaluate((img) => img.decode());
  assert.ok(await rebuiltArtwork.last().evaluate((img) => img.naturalWidth > 0), 'rebuilt artwork loads after scrolling');
  await page.goto(`${origin}/en/templates/kanha`, { waitUntil: 'load', timeout: 120000 });
  const detailFrame = page.locator('.crossfade article img[src="/frames/kanha.jpg"]').first();
  assert.notEqual(await detailFrame.getAttribute('loading'), 'lazy', 'full-size detail artwork remains eager');
  await page.close();

  const noJs = await browser.newContext({ javaScriptEnabled: false });
  const staticPage = await noJs.newPage();
  await staticPage.goto(`${origin}/en/templates`, { waitUntil: 'load', timeout: 120000 });
  const staticFrame = staticPage.locator('main .grid-cards article img[src^="/frames/"]').last();
  await staticFrame.scrollIntoViewIfNeeded();
  await staticFrame.evaluate((img) => img.decode());
  assert.ok(await staticFrame.evaluate((img) => img.naturalWidth > 0), 'gallery artwork loads without JavaScript');
  await noJs.close();

  if (process.env.PRINT_SAMPLE_ORIGIN) {
    const printPage = await browser.newPage();
    for (const slug of ['kanha', 't2-green-lotus', 't3-murugan-vel', 't4-stone-arch']) {
      const response = await printPage.goto(`${process.env.PRINT_SAMPLE_ORIGIN}/print/sample/${slug}?lang=hi`, { waitUntil: 'domcontentloaded', timeout: 120000 });
      assert.ok(response?.ok(), `${slug} print sample loads`);
      await printPage.waitForSelector('[data-print-ready=true]', { state: 'attached', timeout: 30000 });
      assert.notEqual(await printPage.locator('article img').first().getAttribute('loading'), 'lazy', `${slug} print artwork remains eager`);
    }
    await printPage.close();
  }

  console.log('Gallery artwork loads on scroll with and without JavaScript.');
} finally {
  await browser.close();
}

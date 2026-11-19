import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import sharp from 'sharp';

const origin = process.env.APP_ORIGIN || 'http://localhost:3000';
const browser = await chromium.launch();
const failures = [];

async function check(name, action) {
  try {
    await action();
    console.log(`PASS ${name}`);
  } catch (error) {
    failures.push(`${name}: ${error.message}`);
    console.error(`FAIL ${name}: ${error.message}`);
  }
}

try {
  for (const [width, reduced] of [[1440, false], [1440, true], [390, false], [390, true]]) {
    const page = await browser.newPage({
      viewport: { width, height: width === 390 ? 844 : 900 },
      reducedMotion: reduced ? 'reduce' : 'no-preference',
    });
    page.setDefaultTimeout(7000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.addInitScript(() => {
      const original = Element.prototype.scrollIntoView;
      window.showcaseScrollCalls = [];
      Element.prototype.scrollIntoView = function (options) {
        window.showcaseScrollCalls.push(options);
        return original.call(this, options);
      };
    });
    let releaseThumbnails;
    const thumbnailsReady = new Promise(resolve => { releaseThumbnails = resolve; });
    await page.route('**/brand/thumbs/*.png', async route => {
      await thumbnailsReady;
      await route.continue();
    });
    await page.goto(`${origin}/showcase`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    const next = page.getByRole('button', { name: 'Next template' });
    const previous = page.getByRole('button', { name: 'Previous template' });
    const status = page.locator('nav[aria-label="Templates"] p');
    await next.waitFor({ state: 'visible', timeout: 60000 });
    const mode = `${width}px ${reduced ? 'reduced' : 'normal'}`;
    await check(`${mode}: loading feedback is announced`, async () => {
      await page.getByRole('status').getByText('Loading template…').waitFor({ state: 'visible', timeout: 7000 });
    });
    releaseThumbnails();
    await page.waitForTimeout(2500);

    if (width === 390) {
      await check(`${mode}: the sheet clears the mobile viewport and controls`, async () => {
        for (const [viewportWidth, viewportHeight] of [[390, 844], [320, 640], [600, 390], [390, 844]]) {
          await page.setViewportSize({ width: viewportWidth, height: viewportHeight });
          await page.waitForTimeout(1000);
          const nav = await page.locator('nav[aria-label="Templates"]').boundingBox();
          const { data, info } = await sharp(await page.screenshot()).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
          const pixel = (x, y) => [...data.subarray((y * info.width + x) * 4, (y * info.width + x) * 4 + 3)];
          const background = pixel(8, 8);
          const difference = value => value.reduce((sum, channel, i) => sum + Math.abs(channel - background[i]), 0);
          for (const [name, x, y] of [
            ['left edge', 8, Math.floor(nav.y / 2)],
            ['right edge', viewportWidth - 9, Math.floor(nav.y / 2)],
            ['above controls', Math.floor(viewportWidth / 2), Math.floor(nav.y) - 10],
          ]) {
            assert.ok(difference(pixel(x, y)) < 60, `${viewportWidth}x${viewportHeight} ${name} contains cropped sheet content`);
          }
        }
      });
    }

    await check(`${mode}: Enter and Space activate focused buttons`, async () => {
      const initial = await status.innerText();
      await next.focus();
      await page.keyboard.press('Enter');
      await page.waitForFunction(text => document.querySelector('nav[aria-label="Templates"] p')?.innerText !== text, initial);
      const afterEnter = await status.innerText();
      await next.focus();
      await page.keyboard.press('Space');
      await page.waitForFunction(text => document.querySelector('nav[aria-label="Templates"] p')?.innerText !== text, afterEnter);
      const afterSpace = await status.innerText();
      await previous.focus();
      await page.keyboard.press('Enter');
      await page.waitForFunction(text => document.querySelector('nav[aria-label="Templates"] p')?.innerText !== text, afterSpace);
      assert.equal((await page.evaluate(() => window.showcaseScrollCalls)).length, 0, 'button activation must not start section scrolling');
    });

    await check(`${mode}: canvas keyboard shortcut respects motion preference`, async () => {
      const container = page.locator('.showcase-scroll-container > div').first();
      await container.focus();
      const initial = await status.innerText();
      await page.keyboard.press('ArrowRight');
      await page.waitForFunction(text => document.querySelector('nav[aria-label="Templates"] p')?.innerText !== text, initial);
      await page.keyboard.press('Enter');
      const calls = await page.evaluate(() => window.showcaseScrollCalls);
      assert.ok(calls.length > 0, 'focused showcase supports section navigation');
      assert.equal(calls.at(-1)?.behavior, reduced ? 'instant' : 'smooth');
      await page.emulateMedia({ reducedMotion: reduced ? 'no-preference' : 'reduce' });
      await container.focus();
      await page.keyboard.press('Enter');
      const updatedCalls = await page.evaluate(() => window.showcaseScrollCalls);
      assert.equal(updatedCalls.at(-1)?.behavior, reduced ? 'smooth' : 'instant', 'live preference changes apply without reloading');
      await page.emulateMedia({ reducedMotion: reduced ? 'reduce' : 'no-preference' });
    });

    await check(`${mode}: loading and repeated template switches have no React errors`, async () => {
      for (let i = 0; i < 6; i++) {
        await next.click();
        await page.waitForTimeout(150);
      }
      await page.waitForTimeout(1000);
      await page.goto(`${origin}/en`, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await page.waitForTimeout(300);
      assert.deepEqual(errors, []);
    });
    await page.close();
  }
} finally {
  await browser.close();
}

assert.deepEqual(failures, [], failures.join('\n'));

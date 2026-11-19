import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const origin = process.env.APP_ORIGIN ?? 'http://localhost:3000';
const browser = await chromium.launch();
try {
  for (const viewport of [{ width: 1440, height: 900 }, { width: 375, height: 812 }]) {
    for (const javaScriptEnabled of [true, false]) {
      const context = await browser.newContext({ viewport, javaScriptEnabled });
      const page = await context.newPage();
      try {
        const response = await page.goto(`${origin}/en/templates`, { waitUntil: 'load', timeout: 120000 });
        assert.ok(response?.ok(), 'gallery loads');
        const cards = page.locator('main .grid-cards > li');
        assert.ok(await cards.count() > 10, 'gallery retains all cards');
        const lastCard = cards.last();
        const sheet = lastCard.locator('.sheet-frame').first();
        assert.equal(await sheet.evaluate((element) => getComputedStyle(element).contentVisibility), 'auto', 'offscreen sheets can skip rendering');
        const label = await sheet.getAttribute('aria-label');
        assert.ok(label, 'sheet retains its accessible name');
        assert.equal(await page.getByRole('img', { name: label, exact: true }).count(), 1, 'offscreen sheet remains accessible');
        const before = await sheet.boundingBox();
        assert.ok(before && before.width > 0 && before.height > 0, 'offscreen sheet reserves its space');
        await lastCard.scrollIntoViewIfNeeded();
        const after = await sheet.boundingBox();
        assert.ok(after && Math.abs(after.width - before.width) < 1 && Math.abs(after.height - before.height) < 1, 'sheet size remains stable after scrolling');
        const image = sheet.locator('img').first();
        if (await image.count()) await image.evaluate((element) => element.decode());
        await lastCard.locator('a').focus();
        assert.ok(await lastCard.locator('a').evaluate((element) => element === document.activeElement), 'offscreen card remains keyboard focusable');
      } finally {
        await context.close();
      }
    }
  }
  console.log('Gallery sheets preserve size, artwork and keyboard access on desktop and mobile, with and without JavaScript.');
} finally {
  await browser.close();
}

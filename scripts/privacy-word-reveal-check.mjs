import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { readFile } from 'node:fs/promises';

const origin = process.env.APP_ORIGIN ?? 'http://localhost:3018';
const browser = await chromium.launch();
try {
  for (const locale of ['en', 'hi', 'mr']) {
    const messages = JSON.parse(await readFile(`src/i18n/messages/${locale}.json`, 'utf8'));
    const page = await browser.newPage({ viewport: { width: locale === 'en' ? 1440 : 375, height: 844 } });
    await page.goto(`${origin}/${locale}`, { waitUntil: 'networkidle', timeout: 120000 });
    const paragraph = page.locator('.privacy-word-reveal');
    await paragraph.waitFor();
    assert.equal(await paragraph.locator('.visually-hidden').textContent(), messages.home.privacyBody, 'screen readers receive the original sentence');
    const words = paragraph.locator('[aria-hidden="true"] > span');
    assert.ok(await words.count() > 1);
    assert.equal((await paragraph.locator('[aria-hidden="true"]').textContent()).replace(/\s+/g, ' ').trim(), messages.home.privacyBody.replace(/\s+/g, ' ').trim());
    const top = await paragraph.evaluate(el => el.getBoundingClientRect().top + scrollY);
    await page.evaluate(y => window.scrollTo(0, y), top - 840 * 0.89);
    await page.waitForTimeout(250);
    const before = Number(await words.last().evaluate(el => getComputedStyle(el).getPropertyValue('--word-progress')));
    const contrast = await paragraph.evaluate(() => {
      const style = getComputedStyle(document.documentElement);
      const lum = hex => {
        const rgb = hex.trim().match(/[\da-f]{2}/gi).map(x => parseInt(x, 16) / 255).map(x => x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
        return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
      };
      return (lum(style.getPropertyValue('--canvas')) + 0.05) / (lum(style.getPropertyValue('--muted')) + 0.05);
    });
    assert.ok(contrast >= 4.5, `muted text contrast ${contrast}`);
    await page.evaluate(y => window.scrollTo(0, y), top - 840 * 0.65);
    await page.waitForTimeout(250);
    const firstMid = Number(await words.first().evaluate(el => getComputedStyle(el).getPropertyValue('--word-progress')));
    const lastMid = Number(await words.last().evaluate(el => getComputedStyle(el).getPropertyValue('--word-progress')));
    assert.ok(firstMid > lastMid, 'words emphasize in reading order');
    if (process.env.UI_SCREENSHOTS_DIR) await page.screenshot({ path: `${process.env.UI_SCREENSHOTS_DIR}/privacy-word-reveal-${locale}.png` });
    await page.evaluate(y => window.scrollTo(0, y), top + 200);
    await page.waitForTimeout(250);
    const after = Number(await words.last().evaluate(el => getComputedStyle(el).getPropertyValue('--word-progress')));
    assert.ok(after > before + 0.5, `last word emphasizes on scroll: ${before} -> ${after}`);
    await page.evaluate(y => window.scrollTo(0, y), top - 840 * 0.89);
    await page.waitForTimeout(250);
    const back = Number(await words.last().evaluate(el => getComputedStyle(el).getPropertyValue('--word-progress')));
    assert.ok(back < after - 0.5, 'scrolling backwards reverses emphasis');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.waitForFunction(() => getComputedStyle(document.querySelector('.privacy-word-reveal [aria-hidden="true"] > span:last-child')).color === 'rgb(28, 27, 26)');
    assert.ok(await page.getByRole('link', { name: messages.home.privacyLink }).count() > 0);
    if (process.env.UI_SCREENSHOTS_DIR && locale === 'en') {
      await paragraph.scrollIntoViewIfNeeded();
      await page.screenshot({ path: `${process.env.UI_SCREENSHOTS_DIR}/privacy-reduced.png` });
    }
    await page.close();
  }
  const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 375, height: 844 } });
  await page.goto(`${origin}/en`, { waitUntil: 'domcontentloaded', timeout: 120000 });
  const paragraph = page.locator('.privacy-word-reveal');
  assert.ok(await paragraph.isVisible(), 'paragraph remains visible without JavaScript');
  assert.equal(await paragraph.evaluate(el => { for (let node = el; node; node = node.parentElement) if (getComputedStyle(node).opacity === '0') return false; return true; }), true, 'no ancestor hides the paragraph');
  assert.equal(await paragraph.locator('.visually-hidden').textContent(), JSON.parse(await readFile('src/i18n/messages/en.json', 'utf8')).home.privacyBody);
  await page.close();
  console.log('Privacy reveal: scroll, reverse, translations, accessibility text, reduced motion and no-JavaScript checks passed.');
} finally { await browser.close(); }

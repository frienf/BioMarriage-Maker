import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const origin = process.env.APP_ORIGIN ?? 'http://localhost:3000';
const zones = {
  kartikeya: [[0, 90, 98, 1037], [700, 90, 794, 1037]],
  'sri-yantra': [[0, 840, 145, 1123], [650, 930, 794, 1123], [0, 995, 230, 1123], [560, 995, 794, 1123]],
  'durga-yantra': [[0, 830, 170, 1123], [625, 830, 794, 1123], [0, 955, 280, 1123], [514, 955, 794, 1123]],
};
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1000, height: 1300 } });
const failures = [];

try {
  for (const [slug, artwork] of Object.entries(zones)) {
    for (const [lang, photo] of ['en', 'hi', 'mr'].flatMap((lang) => [[lang, true], [lang, false]])) {
      const response = await page.goto(`${origin}/print/sample/${slug}?lang=${lang}&galleryPhoto=${photo ? 1 : 0}`, { waitUntil: 'networkidle', timeout: 60000 });
      const id = `${slug}/${lang}/${photo ? 'photo' : 'no-photo'}`;
      assert.ok(response?.ok(), `${id}: HTTP ${response?.status()}`);
      await page.waitForSelector('[data-print-ready="true"]', { state: 'attached' });
      const collisions = await page.evaluate((areas) => {
        const article = document.querySelector('article');
        const bounds = article.getBoundingClientRect();
        const walker = document.createTreeWalker(article, NodeFilter.SHOW_TEXT);
        const hits = [];
        while (walker.nextNode()) {
          const node = walker.currentNode;
          if (!node.textContent.trim() || node.parentElement.closest('[aria-hidden="true"]')) continue;
          const range = document.createRange();
          range.selectNodeContents(node);
          for (const rect of range.getClientRects()) {
            if (areas.some(([left, top, right, bottom]) =>
              Math.min(rect.right, bounds.left + right) - Math.max(rect.left, bounds.left + left) > 2 &&
              Math.min(rect.bottom, bounds.top + bottom) - Math.max(rect.top, bounds.top + top) > 2
            )) hits.push(node.textContent.trim());
          }
        }
        return [...new Set(hits)];
      }, artwork);
      if (collisions.length) failures.push(`${id}: ${collisions.join(', ')}`);
      const height = await page.locator('article').evaluate((article) => article.scrollHeight);
      if (height > 1125) failures.push(`${id}: page overflows by ${height - 1123}px`);
      console.log(`${collisions.length || height > 1125 ? 'FAIL' : 'PASS'} ${id}`, collisions.join(', '));
    }
  }
} finally {
  await browser.close();
}
assert.deepEqual(failures, [], failures.join('\n'));

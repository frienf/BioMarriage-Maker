import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Run against a production server; each page has a fresh cache.
const origin = process.env.APP_ORIGIN ?? 'http://localhost:3000';
const browser = await chromium.launch();
try {
  const runs = [];
  for (let i = 0; i < 6; i++) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    const response = await page.goto(`${origin}/en/templates`, { waitUntil: 'load', timeout: 120000 });
    assert.ok(response?.ok(), `gallery returned ${response?.status() ?? 'no response'}`);
    const measurement = await page.evaluate(() => {
      const navigation = performance.getEntriesByType('navigation')[0];
      const resources = performance.getEntriesByType('resource');
      return {
        loadMs: Math.round(navigation.loadEventEnd),
        transferBytes: Math.round(navigation.transferSize + resources.reduce((sum, entry) => sum + entry.transferSize, 0)),
        resources: resources.length,
        sheets: document.querySelectorAll('main article').length
      };
    });
    if (i > 0) runs.push(measurement);
    await page.close();
  }
  const ordered = runs.map((run) => run.loadMs).sort((a, b) => a - b);
  console.log(JSON.stringify({ origin, medianLoadMs: ordered[2], runs }, null, 2));
} finally {
  await browser.close();
}

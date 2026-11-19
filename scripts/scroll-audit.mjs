import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const output = process.env.SCROLL_AUDIT_DIR || join(process.env.TEMP || '.', 'biodata-scroll-audit');
const label = process.argv[2] || 'run';
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true });
const results = { browser: browser.version(), label, viewports: [] };

for (const width of [1440, 768, 390]) {
  const page = await browser.newPage({ viewport: { width, height: width === 390 ? 844 : 900 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.addInitScript(() => {
    window.__audit = { cls: 0, longTasks: [] };
    new PerformanceObserver(list => { for (const entry of list.getEntries()) if (!entry.hadRecentInput) window.__audit.cls += entry.value; }).observe({ type: 'layout-shift', buffered: true });
    new PerformanceObserver(list => { for (const entry of list.getEntries()) window.__audit.longTasks.push({ start: entry.startTime, duration: entry.duration }); }).observe({ type: 'longtask', buffered: true });
  });
  await page.goto('http://localhost:3000/en', { waitUntil: 'networkidle', timeout: 120000 });
  await page.screenshot({ path: join(output, `${label}-${width}.png`), fullPage: true });
  const start = await page.evaluate(() => ({ width: document.documentElement.scrollWidth, viewport: innerWidth, height: document.documentElement.scrollHeight, title: document.title }));
  const measurements = await page.evaluate(async () => {
    const runs = [];
    for (let run = 0; run < 3; run++) {
      window.scrollTo(0, 0);
      await new Promise(resolve => setTimeout(resolve, 250));
      const frames = [];
      let previous;
      const start = performance.now();
      await new Promise(resolve => {
        function step(now) {
          if (previous !== undefined) frames.push(now - previous);
          previous = now;
          const fraction = Math.min((now - start) / 10000, 1);
          const progress = fraction < 0.5 ? fraction * 2 : (1 - fraction) * 2;
          window.scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * progress);
          if (fraction < 1) requestAnimationFrame(step); else resolve();
        }
        requestAnimationFrame(step);
      });
      const sorted = [...frames].sort((a, b) => a - b);
      runs.push({ count: frames.length, p95: sorted[Math.floor(sorted.length * 0.95)], over33: frames.filter(n => n > 33.3).length / frames.length });
    }
    return { runs, ...window.__audit };
  });
  results.viewports.push({ ...start, errors, ...measurements });
  await page.close();
}
console.log(JSON.stringify(results, null, 2));
await browser.close();
